import type { RecordError } from "@/components/record/types";
import {
  FULFILMENT_STATUSES,
  INVOICE_WINDOW_DAYS,
} from "@/features/purchase-order/constants";
import type {
  CreatePoValues,
  PoAcceptanceValues,
  PoChangeValues,
  PoDeclineValues,
  PoDemoAction,
  PoFeedbackValues,
  PoFromRfqInput,
  PoInvoiceValues,
  PoRejectionResolution,
  PoShipment,
  PoShipmentValues,
  PoStatus,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  changeFieldLabel,
  createPoActivity,
  declineCategoryLabel,
  formatChangeValue,
  getChangeCurrentValue,
  getPoPermissions,
  parseInteger,
  parseMoney,
  validateAcceptance,
  validateChange,
  validateCreatePo,
  validateDecline,
  validateInvoice,
  validateShipment,
  withDerivedQuantities,
} from "@/features/purchase-order/utils";
import type { ShipmentLogistics } from "@/features/shipment/types";
import { createShipmentEvent } from "@/features/shipment/utils";
import { PURCHASE_ORDERS_MOCK } from "@/mock/purchase-orders.mock";
import type { UploadFn } from "@/types/upload.types";
import { isoDateFromToday } from "@/utils/deadline.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { simulateUpload } from "@/utils/upload.utils";

export type PoErrorCode =
  "not_found" | "deadline_passed" | "invalid_state" | "validation" | "stale";

export class PoServiceError extends Error {
  readonly code: PoErrorCode;

  constructor(code: PoErrorCode, message: string) {
    super(message);
    this.name = "PoServiceError";
    this.code = code;
  }
}

let poRecords: PurchaseOrderItem[] = structuredClone(PURCHASE_ORDERS_MOCK);

function mockResolve<T>(value: T, delayMs = 500, signal?: AbortSignal) {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(value);
    }, delayMs);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

const fail = (code: PoErrorCode, message: string): never => {
  throw new PoServiceError(code, message);
};

const find = (id: string): PurchaseOrderItem =>
  poRecords.find((po) => po.id === id) ??
  fail("not_found", `Purchase order ${id} could not be found.`);

const assertFresh = (po: PurchaseOrderItem, expected: PoStatus | undefined) => {
  if (expected && po.status !== expected) {
    fail(
      "stale",
      "This order was updated since you opened it. Reload to see the latest version.",
    );
  }
};

const firstError = (errors: object) => {
  const message = Object.values(errors).find(Boolean);
  if (message) fail("validation", String(message));
};

const save = (
  id: string,
  update: (po: PurchaseOrderItem) => PurchaseOrderItem,
): PurchaseOrderItem => {
  const next = withDerivedQuantities(update(structuredClone(find(id))));
  poRecords = poRecords.map((po) => (po.id === id ? next : po));
  return structuredClone(next);
};

const nextPoId = () => {
  const year = new Date().getFullYear();
  const max = poRecords.reduce((highest, po) => {
    const number = Number(po.id.match(/(\d+)$/)?.[1]);
    return Number.isSafeInteger(number) ? Math.max(highest, number) : highest;
  }, 0);
  return `PO-${year}-${String(max + 1).padStart(4, "0")}`;
};

const nextGrn = () =>
  `GRN-${new Date().getFullYear()}-${String(3300 + poRecords.length * 7 + Math.floor(Math.random() * 7)).padStart(4, "0")}`;

const nextShipmentId = () => {
  const highest = poRecords
    .flatMap((po) => po.shipments)
    .reduce((max, shipment) => {
      const number = Number(shipment.id.match(/(\d+)$/)?.[1]);
      return Number.isSafeInteger(number) ? Math.max(max, number) : max;
    }, 0);
  return `SHP-${new Date().getFullYear()}-${String(highest + 1).padStart(4, "0")}`;
};

const buildOrder = (
  input: Omit<
    PurchaseOrderItem,
    | "id"
    | "value"
    | "status"
    | "issuedAt"
    | "revision"
    | "dispatchAllocated"
    | "received"
    | "replacedQuantity"
    | "changeRequests"
    | "shipments"
    | "rejectedInvoiceNumbers"
    | "activity"
  >,
  description: string,
): PurchaseOrderItem =>
  withDerivedQuantities({
    ...input,
    id: nextPoId(),
    value: 0,
    status: "awaiting_acceptance",
    issuedAt: new Date().toISOString(),
    revision: 1,
    dispatchAllocated: 0,
    received: 0,
    replacedQuantity: 0,
    changeRequests: [],
    shipments: [],
    rejectedInvoiceNumbers: [],
    activity: [
      createPoActivity("buyer", "Purchase order released", description),
    ],
  });

export const createPurchaseOrderFromRfq = (
  input: PoFromRfqInput,
): PurchaseOrderItem => {
  const po = buildOrder(
    {
      ...input,
      respondBy: isoDateFromToday(3),
      buyerNotes: `Raised from ${input.rfqId}.`,
    },
    `Raised from ${input.rfqId}.`,
  );
  poRecords = [po, ...poRecords];
  return structuredClone(po);
};

export const purchaseOrdersService = {
  async getPurchaseOrders(signal?: AbortSignal): Promise<PurchaseOrderItem[]> {
    return mockResolve(structuredClone(poRecords), 600, signal);
  },

  async getPurchaseOrder(
    id: string,
    signal?: AbortSignal,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 450, signal);
    return structuredClone(find(id));
  },

  uploadDocument: ((file, handlers) =>
    simulateUpload(file, handlers, "You")) satisfies UploadFn,

  async acceptOrder(
    id: string,
    values: PoAcceptanceValues,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 700);
    const po = find(id);
    assertFresh(po, expected);
    const permissions = getPoPermissions(po);
    if (
      permissions.respondDeadlinePassed &&
      po.status === "awaiting_acceptance"
    )
      fail("deadline_passed", "The acceptance window has closed.");
    if (!permissions.canAccept)
      fail("invalid_state", "This order can't be accepted now.");
    firstError(validateAcceptance(values, po));

    return save(id, (current) => ({
      ...current,
      status: "in_progress",
      acceptance: {
        promisedDispatchDate: values.promisedDispatchDate,
        expectedArrivalDate: values.expectedArrivalDate,
        note: values.note.trim() || undefined,
        documents: values.documents,
        at: new Date().toISOString(),
      },
      activity: [
        ...current.activity,
        createPoActivity(
          "supplier",
          "Order accepted",
          `Arrival committed for ${values.expectedArrivalDate}.`,
        ),
      ],
    }));
  },

  async declineOrder(
    id: string,
    values: PoDeclineValues,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 600);
    const po = find(id);
    assertFresh(po, expected);
    if (!getPoPermissions(po).canDecline)
      fail(
        po.status === "awaiting_acceptance"
          ? "deadline_passed"
          : "invalid_state",
        "This order can't be declined now.",
      );
    firstError(validateDecline(values));
    const label = declineCategoryLabel(values.category);

    return save(id, (current) => ({
      ...current,
      status: "declined",
      declineReason: `${label}: ${values.reason.trim()}`,
      activity: [
        ...current.activity,
        createPoActivity("supplier", "Order declined", label),
      ],
    }));
  },

  async requestChange(
    id: string,
    values: PoChangeValues,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 600);
    const po = find(id);
    assertFresh(po, expected);
    const permissions = getPoPermissions(po);
    if (!permissions.canRequestChange)
      fail("invalid_state", "A change can't be requested right now.");
    firstError(validateChange(values, po, permissions.changeFields));
    const preAcceptance = po.status === "awaiting_acceptance";
    const proposed =
      values.field === "price"
        ? String(parseMoney(values.proposedValue))
        : values.proposedValue.trim();

    return save(id, (current) => ({
      ...current,
      status: preAcceptance ? "change_requested" : current.status,
      changeRequests: [
        ...current.changeRequests,
        {
          id: `chg-${Date.now().toString(36)}`,
          field: values.field,
          currentValue: getChangeCurrentValue(current, values.field),
          proposedValue: proposed,
          reason: values.reason.trim(),
          requestedAt: new Date().toISOString(),
          stage: preAcceptance ? "pre_acceptance" : "fulfilment",
        },
      ],
      activity: [
        ...current.activity,
        createPoActivity(
          "supplier",
          preAcceptance ? "Change requested" : "Delivery extension requested",
          `${changeFieldLabel(values.field)} → ${formatChangeValue(current, values.field, proposed)}`,
        ),
      ],
    }));
  },

  async withdrawChange(
    id: string,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 500);
    const po = find(id);
    assertFresh(po, expected);
    if (!getPoPermissions(po).pendingChange)
      fail("invalid_state", "There is no pending change request.");

    return save(id, (current) => ({
      ...current,
      status:
        current.status === "change_requested"
          ? "awaiting_acceptance"
          : current.status,
      changeRequests: current.changeRequests.map((change) =>
        change.response
          ? change
          : {
              ...change,
              response: { outcome: "withdrawn", at: new Date().toISOString() },
            },
      ),
      activity: [
        ...current.activity,
        createPoActivity("supplier", "Change request withdrawn"),
      ],
    }));
  },

  async createShipment(
    id: string,
    values: PoShipmentValues,
    expected: PoStatus,
    logistics?: ShipmentLogistics,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 700);
    const po = find(id);
    assertFresh(po, expected);
    const permissions = getPoPermissions(po);
    if (FULFILMENT_STATUSES.includes(po.status) && permissions.shipWindowClosed)
      fail(
        "deadline_passed",
        "The delivery window has closed. Request an extension first.",
      );
    if (!permissions.canCreateShipment)
      fail("invalid_state", "Shipments can't be created for this order now.");
    firstError(validateShipment(values, permissions.quantities.remaining));

    const shipment: PoShipment = {
      id: nextShipmentId(),
      quantity: parseInteger(values.quantity) ?? 0,
      plannedDispatchDate: values.plannedDispatchDate,
      expectedArrivalDate: values.expectedArrivalDate,
      transportMode: values.transportMode,
      carrier: values.carrier.trim(),
      trackingReference: values.trackingReference.trim(),
      packageCount: parseInteger(values.packageCount) ?? 1,
      note: values.note.trim() || undefined,
      documents: values.documents,
      status: "in_transit",
      createdAt: new Date().toISOString(),
      replacement: po.replacedQuantity > 0 && po.inspection === undefined,
      logistics,
    };

    return save(id, (current) => ({
      ...current,
      shipments: [...current.shipments, shipment],
      activity: [
        ...current.activity,
        createPoActivity(
          "supplier",
          shipment.replacement
            ? "Replacement shipment created"
            : "Shipment created",
          `${shipment.id} · ${formatQuantity(shipment.quantity, current.unit)}`,
        ),
      ],
    }));
  },

  async resolveRejection(
    id: string,
    resolution: PoRejectionResolution,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 600);
    const po = find(id);
    assertFresh(po, expected);
    if (!getPoPermissions(po).needsRejectionDecision || !po.inspection)
      fail("invalid_state", "There is nothing to resolve on this order.");
    const rejected = po.inspection!.rejectedQuantity;

    return save(id, (current) =>
      resolution === "replacement"
        ? {
            ...current,
            status: "partially_received",
            replacedQuantity: current.replacedQuantity + rejected,
            inspection: undefined,
            invoiceBy: undefined,
            deliveryDate:
              current.deliveryDate > isoDateFromToday(7)
                ? current.deliveryDate
                : isoDateFromToday(7),
            activity: [
              ...current.activity,
              createPoActivity(
                "supplier",
                "Replacement chosen",
                `${formatQuantity(rejected, current.unit)} to be re-shipped.`,
              ),
            ],
          }
        : {
            ...current,
            inspection: {
              ...current.inspection!,
              resolution: "credit_note",
              resolvedAt: new Date().toISOString(),
            },
            activity: [
              ...current.activity,
              createPoActivity(
                "supplier",
                "Credit note accepted",
                `Invoice only the ${formatQuantity(current.inspection!.acceptedQuantity, current.unit)} accepted.`,
              ),
            ],
          },
    );
  },

  async submitInvoice(
    id: string,
    values: PoInvoiceValues,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 800);
    const po = find(id);
    assertFresh(po, expected);
    const permissions = getPoPermissions(po);
    if (permissions.invoiceDeadlinePassed)
      fail("deadline_passed", "The invoice window has closed.");
    if (!permissions.canSubmitInvoice)
      fail(
        "invalid_state",
        "An invoice can't be submitted for this order now.",
      );
    firstError(validateInvoice(values, po, permissions.billableAmount));
    const amount = parseMoney(values.amount) ?? 0;

    return save(id, (current) => ({
      ...current,
      status: "invoiced",
      invoice: {
        number: values.number.trim(),
        date: values.date,
        amount,
        documents: values.documents,
        submittedAt: new Date().toISOString(),
        status: "submitted",
        note: values.note?.trim() || undefined,
      },
      activity: [
        ...current.activity,
        createPoActivity(
          "supplier",
          "Invoice submitted",
          `${values.number.trim()} · ${formatCurrency(amount, current.currency)}`,
        ),
      ],
    }));
  },

  async withdrawInvoice(
    id: string,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 600);
    const po = find(id);
    assertFresh(po, expected);
    if (po.status !== "invoiced" || po.invoice?.status !== "submitted")
      fail(
        "invalid_state",
        "Only invoices still under review can be withdrawn.",
      );

    return save(id, (current) => ({
      ...current,
      status: "invoice_pending",
      invoice: {
        ...current.invoice!,
        status: "withdrawn",
        withdrawnAt: new Date().toISOString(),
      },
      activity: [
        ...current.activity,
        createPoActivity(
          "supplier",
          "Invoice withdrawn",
          current.invoice!.number,
        ),
      ],
    }));
  },

  async sendPaymentReminder(
    id: string,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 500);
    const po = find(id);
    assertFresh(po, expected);
    if (!getPoPermissions(po).canSendReminder)
      fail(
        "invalid_state",
        "A reminder was already sent in the last 24 hours.",
      );

    return save(id, (current) => ({
      ...current,
      payment: { ...current.payment!, remindedAt: new Date().toISOString() },
      activity: [
        ...current.activity,
        createPoActivity("supplier", "Payment reminder sent"),
      ],
    }));
  },

  async rateBuyer(
    id: string,
    values: PoFeedbackValues,
    expected: PoStatus,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 500);
    const po = find(id);
    assertFresh(po, expected);
    if (!getPoPermissions(po).canRate)
      fail("invalid_state", "This order can't be rated.");
    if (
      !Number.isInteger(values.rating) ||
      values.rating < 1 ||
      values.rating > 5
    )
      fail("validation", "Choose a rating from 1 to 5.");
    if (values.comment.trim().length > 500)
      fail("validation", "Keep the comment under 500 characters.");

    return save(id, (current) => ({
      ...current,
      feedback: {
        rating: values.rating,
        comment: values.comment.trim() || undefined,
        at: new Date().toISOString(),
      },
      activity: [
        ...current.activity,
        createPoActivity("supplier", "Buyer rated", `${values.rating} / 5`),
      ],
    }));
  },

  /** DEMO: creates a PO as if the buyer released it. */
  async createOrder(values: CreatePoValues): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 700);
    firstError(validateCreatePo(values));
    const days = Number(values.paymentTermDays) || 0;
    const po = buildOrder(
      {
        product: values.product.trim(),
        quantity: parseInteger(values.quantity) ?? 1,
        unit: values.unit,
        unitPrice: parseMoney(values.unitPrice) ?? 0,
        currency: values.currency,
        taxRate: Number(values.taxRate) || 0,
        buyer: values.buyer.trim(),
        deliveryDestination: values.deliveryDestination.trim(),
        paymentTerms:
          days === 0 ? "Immediate on approval" : `${days} days from invoice`,
        paymentTermDays: days,
        respondBy: values.respondBy,
        deliveryDate: values.deliveryDate,
        buyerNotes: values.buyerNotes.trim() || undefined,
        documents: values.documents,
      },
      "Created from the demo form.",
    );
    poRecords = [po, ...poRecords];
    return structuredClone(po);
  },

  /** DEMO: simulates what the buyer / finance / stores team does. */
  async demoBuyerAction(
    id: string,
    action: PoDemoAction,
    shipmentId?: string,
  ): Promise<PurchaseOrderItem> {
    await mockResolve(undefined, 500);
    const po = find(id);
    const permissions = getPoPermissions(po);
    const pending = permissions.pendingChange;
    const today = isoDateFromToday(0);
    const later = (date: string | undefined, days: number) => {
      const target = isoDateFromToday(days);
      return date && date > target ? date : target;
    };
    const log = (title: string, description?: string) =>
      createPoActivity("buyer", title, description);

    switch (action) {
      case "cancel":
        if (
          po.shipments.some((item) => item.status !== "cancelled") ||
          !["awaiting_acceptance", "change_requested", "in_progress"].includes(
            po.status,
          )
        )
          fail(
            "invalid_state",
            "Orders can only be cancelled before the first shipment.",
          );
        return save(id, (c) => ({
          ...c,
          status: "cancelled",
          cancelReason: "Requirement changed at the buyer's end.",
          activity: [
            ...c.activity,
            log("Order cancelled", "Requirement changed."),
          ],
        }));

      case "expire":
        if (
          po.status !== "awaiting_acceptance" ||
          permissions.respondDeadlinePassed
        )
          fail("invalid_state", "Only open orders can expire.");
        return save(id, (c) => ({
          ...c,
          respondBy: isoDateFromToday(-1),
          activity: [
            ...c.activity,
            createPoActivity("system", "Acceptance window closed"),
          ],
        }));

      case "approve_change":
      case "reject_change": {
        if (!pending)
          fail("invalid_state", "There is no change request to answer.");
        const approved = action === "approve_change";
        return save(id, (c) => {
          const change = pending!;
          let next: PurchaseOrderItem = {
            ...c,
            changeRequests: c.changeRequests.map((item) =>
              item.id === change.id
                ? {
                    ...item,
                    response: {
                      outcome: approved ? "approved" : "rejected",
                      note: approved
                        ? undefined
                        : "We need the original terms.",
                      at: new Date().toISOString(),
                    },
                  }
                : item,
            ),
          };
          if (approved) {
            if (change.field === "deliveryDate")
              next.deliveryDate = change.proposedValue;
            if (change.field === "quantity")
              next.quantity = Number(change.proposedValue);
            if (change.field === "price")
              next.unitPrice = Number(change.proposedValue);
            if (change.field === "other")
              next.paymentTerms = change.proposedValue;
          }
          if (change.stage === "pre_acceptance") {
            next = {
              ...next,
              status: "awaiting_acceptance",
              revision: approved ? c.revision + 1 : c.revision,
              respondBy: later(c.respondBy, approved ? 2 : 1),
            };
          }
          next.activity = [
            ...c.activity,
            log(
              approved ? "Change approved" : "Change rejected",
              approved && change.stage === "pre_acceptance"
                ? `Amended PO revision ${next.revision} released.`
                : undefined,
            ),
          ];
          return next;
        });
      }

      case "deliver": {
        const shipment = po.shipments.find(
          (item) =>
            item.status === "in_transit" &&
            (!shipmentId || item.id === shipmentId),
        );

        if (!shipment) {
          fail("invalid_state", "No shipment is in transit.");
        }

        return save(id, (c) => {
          const shipments = c.shipments.map((item) =>
            item.id === shipment!.id
              ? {
                  ...item,
                  status: "delivered" as const,
                  deliveredAt: new Date().toISOString(),
                  logistics: item.logistics && {
                    ...item.logistics,
                    stage: "delivered" as const,
                    customsQuery: item.logistics.customsQuery && {
                      ...item.logistics.customsQuery,
                      resolvedAt:
                        item.logistics.customsQuery.resolvedAt ??
                        new Date().toISOString(),
                    },
                    events: [
                      ...item.logistics.events,
                      createShipmentEvent("buyer", "Goods received", {
                        location: c.deliveryDestination,
                        stage: "delivered",
                      }),
                    ],
                  },
                }
              : item,
          );

          return {
            ...c,
            shipments,
          };
        });
      }

      case "qc_pass":
      case "qc_partial": {
        if (po.status !== "received")
          fail("invalid_state", "Goods must be fully received first.");
        const received = permissions.quantities.goodReceived;
        const rejected =
          action === "qc_partial" ? Math.max(1, Math.ceil(received * 0.1)) : 0;
        return save(id, (c) => ({
          ...c,
          status: "invoice_pending",
          invoiceBy: isoDateFromToday(INVOICE_WINDOW_DAYS),
          inspection: {
            grnNumber: nextGrn(),
            acceptedQuantity: received - rejected,
            rejectedQuantity: rejected,
            note: rejected ? "Surface damage found on some units." : undefined,
            at: new Date().toISOString(),
          },
          activity: [
            ...c.activity,
            log(
              rejected ? "Quality check done" : "Quality check passed",
              `${received - rejected} accepted · ${rejected} rejected`,
            ),
          ],
        }));
      }

      case "invoice_expire":
        if (
          po.status !== "invoice_pending" ||
          permissions.invoiceDeadlinePassed
        )
          fail("invalid_state", "The invoice window isn't open.");
        return save(id, (c) => ({
          ...c,
          invoiceBy: isoDateFromToday(-1),
          activity: [
            ...c.activity,
            createPoActivity("system", "Invoice window closed"),
          ],
        }));

      case "invoice_extend":
        if (po.status !== "invoice_pending")
          fail("invalid_state", "No invoice is due.");
        return save(id, (c) => ({
          ...c,
          invoiceBy: later(
            c.invoiceBy && c.invoiceBy > today ? c.invoiceBy : undefined,
            7,
          ),
          activity: [
            ...c.activity,
            log("Invoice window extended", "7 more days"),
          ],
        }));

      case "invoice_approve":
        if (po.status !== "invoiced" || !po.invoice)
          fail("invalid_state", "No invoice to approve.");
        return save(id, (c) => ({
          ...c,
          status: "payment_scheduled",
          invoice: { ...c.invoice!, status: "approved" },
          payment: {
            amount: c.invoice!.amount,
            dueDate: isoDateFromToday(c.paymentTermDays),
          },
          activity: [
            ...c.activity,
            log("Invoice approved", "Payment scheduled"),
          ],
        }));

      case "invoice_reject":
        if (po.status !== "invoiced" || !po.invoice)
          fail("invalid_state", "No invoice to reject.");
        return save(id, (c) => ({
          ...c,
          status: "invoice_pending",
          invoice: {
            ...c.invoice!,
            status: "rejected",
            rejectionReason:
              "GST amount doesn't match the PO. Re-issue with a new number.",
          },
          rejectedInvoiceNumbers: [
            ...c.rejectedInvoiceNumbers,
            c.invoice!.number,
          ],
          invoiceBy: later(c.invoiceBy, 7),
          activity: [
            ...c.activity,
            log("Invoice returned", "GST amount mismatch"),
          ],
        }));

      case "pay":
        if (po.status !== "payment_scheduled" || !po.payment)
          fail("invalid_state", "No payment is scheduled.");
        return save(id, (c) => ({
          ...c,
          status: "completed",
          payment: {
            ...c.payment!,
            paidAt: new Date().toISOString(),
            reference: `UTR${Date.now().toString().slice(-12)}`,
          },
          activity: [
            ...c.activity,
            log(
              "Payment released",
              formatCurrency(c.payment!.amount, c.currency),
            ),
          ],
        }));

      case "payment_overdue":
        if (po.status !== "payment_scheduled" || permissions.paymentOverdue)
          fail(
            "invalid_state",
            "Payment isn't scheduled or is already overdue.",
          );
        return save(id, (c) => ({
          ...c,
          payment: { ...c.payment!, dueDate: isoDateFromToday(-1) },
          activity: [
            ...c.activity,
            createPoActivity("system", "Payment due date passed"),
          ],
        }));
    }
  },
};

export const toPoError = (caught: unknown): RecordError => ({
  message:
    caught instanceof Error
      ? caught.message
      : "Something went wrong. Please try again.",
  stale: caught instanceof PoServiceError && caught.code !== "validation",
});

export const poStore = {
  all: (): PurchaseOrderItem[] => structuredClone(poRecords),
  get: (id: string): PurchaseOrderItem => structuredClone(find(id)),
  save,
  wait: mockResolve,
  fail,
};
