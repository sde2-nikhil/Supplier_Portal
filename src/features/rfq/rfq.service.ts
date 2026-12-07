import type {
  CreateRfqValues,
  RfqItem,
  RfqQuoteValues,
  RfqStatus,
} from "@/features/rfq/types";
import {
  calculateQuoteTotals,
  createActivity,
  getLatestRevision,
  getOptionLabel,
  getRfqPermissions,
  normalizeQuote,
  parseMoney,
  validateCreateRfq,
  validateQuote,
} from "@/features/rfq/utils";
import { RFQS_MOCK } from "@/mock/rfqs.mock";
import { createPurchaseOrderFromRfq } from "@/features/purchase-order/purchaseOrders.service";
import { PAYMENT_TERM_OPTIONS } from "@/features/rfq/constants";
import type { UploadHandlers, UploadedFile } from "@/types/upload.types";
import { isoDateFromToday } from "@/utils/deadline.utils";
import { formatCurrency } from "@/utils/format.utils";
import { simulateUpload } from "@/utils/upload.utils";

export type RfqErrorCode =
  "not_found" | "deadline_passed" | "invalid_state" | "validation" | "stale";

export class RfqServiceError extends Error {
  readonly code: RfqErrorCode;

  constructor(code: RfqErrorCode, message: string) {
    super(message);
    this.name = "RfqServiceError";
    this.code = code;
  }
}

let rfqRecords: RfqItem[] = structuredClone(RFQS_MOCK);

function mockResolve<T>(
  value: T,
  delayMs = 600,
  signal?: AbortSignal,
): Promise<T> {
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

const find = (id: string): RfqItem => {
  const rfq = rfqRecords.find((record) => record.id === id);
  if (!rfq)
    throw new RfqServiceError("not_found", `RFQ ${id} could not be found.`);
  return rfq;
};

/** Rejects writes made from an outdated screen (status changed meanwhile). */
const assertFresh = (rfq: RfqItem, expected: RfqStatus | undefined) => {
  if (expected && rfq.status !== expected) {
    throw new RfqServiceError(
      "stale",
      "This RFQ was updated since you opened it. Reload to see the latest version.",
    );
  }
};

const save = (id: string, update: (rfq: RfqItem) => RfqItem): RfqItem => {
  const current = find(id);
  const next = update(structuredClone(current));
  rfqRecords = rfqRecords.map((record) => (record.id === id ? next : record));
  return structuredClone(next);
};

const assertValidQuote = (
  rfq: RfqItem,
  values: RfqQuoteValues,
  draft: boolean,
) => {
  const errors = validateQuote(values, rfq, { draft });
  const first = Object.values(errors)[0];
  if (first) throw new RfqServiceError("validation", first);
};

const nextRfqId = (): string => {
  const year = new Date().getFullYear();
  const max = rfqRecords.reduce((highest, rfq) => {
    const match = /-(\d+)$/.exec(rfq.id);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  return `RFQ-${year}-${String(max + 1).padStart(4, "0")}`;
};

export type SubmitMode = "initial" | "revision" | "counter_revision";

export const rfqService = {
  getRfqs(signal?: AbortSignal): Promise<RfqItem[]> {
    return mockResolve(structuredClone(rfqRecords), 600, signal);
  },

  async getRfq(id: string, signal?: AbortSignal): Promise<RfqItem> {
    const snapshot = structuredClone(find(id));
    return mockResolve(snapshot, 450, signal);
  },

  async createRfq(values: CreateRfqValues): Promise<RfqItem> {
    const errors = validateCreateRfq(values);
    const first = Object.values(errors)[0];
    if (first) throw new RfqServiceError("validation", first);

    const rfq: RfqItem = {
      id: nextRfqId(),
      requirement: values.requirement.trim(),
      productName: values.productName.trim() || undefined,
      category: values.category,
      specifications: values.specifications.trim() || undefined,
      quantity: Number(values.quantity),
      unit: values.unit,
      currency: values.currency,
      quoteBy: values.quoteBy,
      requiredBy: values.requiredBy || undefined,
      deliveryDestination: values.deliveryDestination.trim(),
      buyer: values.buyer.trim(),
      createdAt: new Date().toISOString(),
      status: "awaiting_quote",
      buyerAttachments: values.attachments.map((file) => ({
        ...file,
        uploadedBy: "Buyer",
      })),
      revisions: [],
      activity: [
        createActivity(
          "buyer",
          "RFQ received",
          "The buyer invited you to quote.",
        ),
      ],
    };

    rfqRecords = [rfq, ...rfqRecords];
    return mockResolve(structuredClone(rfq), 700);
  },

  async saveQuoteDraft(
    id: string,
    values: RfqQuoteValues,
    expected?: RfqStatus,
  ): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    const permissions = getRfqPermissions(rfq, Date.now());

    if (!permissions.canQuote) {
      throw new RfqServiceError(
        permissions.deadlinePassed ? "deadline_passed" : "invalid_state",
        permissions.lockedReason ??
          "Drafts can only be saved before a quotation is submitted.",
      );
    }

    const quote = normalizeQuote(values);
    assertValidQuote(rfq, quote, true);

    const saved = save(id, (record) => ({
      ...record,
      status: "draft",
      quote,
      activity: [
        ...record.activity,
        createActivity(
          "supplier",
          "Draft saved",
          "Quotation saved but not submitted.",
        ),
      ],
    }));
    return mockResolve(saved, 500);
  },

  async discardDraft(id: string, expected?: RfqStatus): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    if (!getRfqPermissions(rfq, Date.now()).canDiscardDraft) {
      throw new RfqServiceError(
        "invalid_state",
        "This draft can no longer be discarded.",
      );
    }

    const saved = save(id, (record) => ({
      ...record,
      status: "awaiting_quote",
      quote: undefined,
      activity: [
        ...record.activity,
        createActivity("supplier", "Draft discarded"),
      ],
    }));
    return mockResolve(saved, 400);
  },

  async submitQuote(
    id: string,
    values: RfqQuoteValues,
    {
      mode,
      expected,
      reason,
    }: { mode: SubmitMode; expected?: RfqStatus; reason?: string },
  ): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    const permissions = getRfqPermissions(rfq, Date.now());
    const allowed =
      mode === "initial"
        ? permissions.canQuote
        : mode === "counter_revision"
          ? permissions.canRespondToCounter
          : permissions.canRevise && rfq.status !== "negotiation";

    if (!allowed) {
      throw new RfqServiceError(
        permissions.deadlinePassed ? "deadline_passed" : "invalid_state",
        permissions.lockedReason ??
          "This quotation can't be submitted in the RFQ's current state.",
      );
    }

    const quote = normalizeQuote(values);
    assertValidQuote(rfq, quote, false);
    const totals = calculateQuoteTotals(quote, rfq.quantity);
    if (!totals)
      throw new RfqServiceError(
        "validation",
        "The quotation total could not be calculated.",
      );

    const revisionNumber = rfq.revisions.length + 1;
    const title =
      revisionNumber === 1 ? "Quotation submitted" : "Quotation revised";

    const saved = save(id, (record) => ({
      ...record,
      // A revision sent in reply to a counter-offer goes back to evaluation.
      status:
        mode === "counter_revision"
          ? "under_review"
          : record.status === "under_review"
            ? "under_review"
            : "submitted",
      quote,
      counterOffer:
        mode === "counter_revision" && record.counterOffer
          ? {
              ...record.counterOffer,
              response: "declined",
              respondedAt: new Date().toISOString(),
            }
          : record.counterOffer,
      revisions: [
        ...record.revisions,
        {
          revision: revisionNumber,
          submittedAt: new Date().toISOString(),
          quote,
          totals,
          reason,
        },
      ],
      activity: [
        ...record.activity,
        createActivity(
          "supplier",
          title,
          `Revision ${revisionNumber} · ${formatCurrency(totals.total, record.currency)}${reason ? ` · ${reason}` : ""}`,
        ),
      ],
    }));
    return mockResolve(saved, 800);
  },

  async acceptCounterOffer(id: string, expected?: RfqStatus): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    const permissions = getRfqPermissions(rfq, Date.now());
    const latest = getLatestRevision(rfq);

    if (!permissions.canRespondToCounter || !rfq.counterOffer || !latest) {
      throw new RfqServiceError(
        "invalid_state",
        permissions.lockedReason ??
          "This counter-offer can no longer be accepted.",
      );
    }

    const quote: RfqQuoteValues = {
      ...latest.quote,
      unitRate: String(rfq.counterOffer.targetUnitRate),
    };
    // Make sure validity still covers the buyer's evaluation window.
    if (quote.validUntil < isoDateFromToday(7))
      quote.validUntil = isoDateFromToday(30);
    const totals = calculateQuoteTotals(quote, rfq.quantity);
    if (!totals)
      throw new RfqServiceError(
        "validation",
        "The quotation total could not be calculated.",
      );

    const saved = save(id, (record) => ({
      ...record,
      status: "under_review",
      quote,
      counterOffer: {
        ...record.counterOffer!,
        response: "accepted",
        respondedAt: new Date().toISOString(),
      },
      revisions: [
        ...record.revisions,
        {
          revision: record.revisions.length + 1,
          submittedAt: new Date().toISOString(),
          quote,
          totals,
          reason: "Accepted buyer counter-offer",
        },
      ],
      activity: [
        ...record.activity,
        createActivity(
          "supplier",
          "Counter-offer accepted",
          `New total ${formatCurrency(totals.total, record.currency)}`,
        ),
      ],
    }));
    return mockResolve(saved, 700);
  },

  async declineCounterOffer(
    id: string,
    message: string,
    expected?: RfqStatus,
  ): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    if (
      !getRfqPermissions(rfq, Date.now()).canRespondToCounter ||
      !rfq.counterOffer
    ) {
      throw new RfqServiceError(
        "invalid_state",
        "This counter-offer can no longer be declined.",
      );
    }

    const saved = save(id, (record) => ({
      ...record,
      status: "under_review",
      counterOffer: {
        ...record.counterOffer!,
        response: "declined",
        respondedAt: new Date().toISOString(),
      },
      activity: [
        ...record.activity,
        createActivity(
          "supplier",
          "Counter-offer declined",
          message.trim() || "Current quotation stands.",
        ),
      ],
    }));
    return mockResolve(saved, 600);
  },

  async withdrawQuote(
    id: string,
    reason: string,
    expected?: RfqStatus,
  ): Promise<RfqItem> {
    const rfq = find(id);
    assertFresh(rfq, expected);
    const permissions = getRfqPermissions(rfq, Date.now());
    if (!permissions.canWithdraw) {
      throw new RfqServiceError(
        permissions.deadlinePassed ? "deadline_passed" : "invalid_state",
        permissions.lockedReason ?? "This quotation can't be withdrawn.",
      );
    }
    if (reason.trim().length < 5)
      throw new RfqServiceError(
        "validation",
        "Tell the buyer why (at least 5 characters).",
      );

    const saved = save(id, (record) => ({
      ...record,
      status: "withdrawn",
      withdrawnReason: reason.trim(),
      activity: [
        ...record.activity,
        createActivity("supplier", "Quotation withdrawn", reason.trim()),
      ],
    }));
    return mockResolve(saved, 600);
  },

  uploadAttachment(
    file: File,
    handlers: UploadHandlers,
  ): Promise<UploadedFile> {
    return simulateUpload(file, handlers, "You");
  },

  /* ---------------- Demo only: simulate buyer-side actions ---------------- */

  async demoBuyerAction(
    id: string,
    action: "review" | "counter" | "award" | "reject" | "expire",
  ): Promise<RfqItem> {
    const rfq = find(id);
    const latest = getLatestRevision(rfq);
    const quoted = ["submitted", "under_review", "negotiation"].includes(
      rfq.status,
    );
    const now = new Date().toISOString();

    const fail = (message: string): never => {
      throw new RfqServiceError("invalid_state", message);
    };

    let saved: RfqItem;
    switch (action) {
      case "review":
        if (rfq.status !== "submitted")
          fail("Only submitted quotations can move to review.");
        saved = save(id, (r) => ({
          ...r,
          status: "under_review",
          activity: [
            ...r.activity,
            createActivity(
              "buyer",
              "Moved to evaluation",
              "The buyer is comparing quotations.",
            ),
          ],
        }));
        break;
      case "counter": {
        if (!quoted || !latest)
          fail("A counter-offer needs a submitted quotation.");
        if (rfq.status === "negotiation" && !rfq.counterOffer?.response)
          fail("A counter-offer is already waiting for your reply.");
        const target = Math.max(
          0.01,
          Math.round(Number(latest!.quote.unitRate) * 0.93 * 100) / 100,
        );
        saved = save(id, (r) => ({
          ...r,
          status: "negotiation",
          counterOffer: {
            targetUnitRate: target,
            message:
              "Thanks for your offer. Can you meet this target price with the same terms?",
            respondBy: isoDateFromToday(2),
            sentAt: now,
          },
          activity: [
            ...r.activity,
            createActivity(
              "buyer",
              "Counter-offer received",
              `Target unit rate ${formatCurrency(target, r.currency)}`,
            ),
          ],
        }));
        break;
      }
      case "award": {
        if (!quoted || !latest) fail("Only active quotations can be awarded.");
        if (getRfqPermissions(rfq, Date.now()).quoteValidityLapsed) {
          fail(
            "The quotation validity has lapsed. Ask the supplier to extend it before awarding.",
          );
        }
        const quote = latest!.quote;
        const unitPrice = parseMoney(quote.unitRate) ?? 0;
        const po = createPurchaseOrderFromRfq({
          rfqId: rfq.id,
          product: rfq.productName || rfq.requirement,
          quantity: rfq.quantity,
          unit: rfq.unit,
          currency: rfq.currency,
          unitPrice,
          taxRate: Number(quote.taxRate) || 0,
          buyer: rfq.buyer,
          deliveryDestination: rfq.deliveryDestination ?? "As per RFQ",
          deliveryDate:
            rfq.requiredBy && rfq.requiredBy > isoDateFromToday(3)
              ? rfq.requiredBy
              : isoDateFromToday(Math.max(7, Number(quote.leadTimeDays) || 14)),
          paymentTerms: getOptionLabel(
            PAYMENT_TERM_OPTIONS,
            quote.paymentTerms,
          ),
          paymentTermDays:
            quote.paymentTerms === "net_60"
              ? 60
              : quote.paymentTerms === "net_30"
                ? 30
                : 0,
          documents: rfq.buyerAttachments,
        });
        const poId = po.id;
        saved = save(id, (r) => ({
          ...r,
          status: "awarded",
          decision: {
            at: now,
            note: "Awarded on best landed cost.",
            purchaseOrderId: poId,
          },
          activity: [
            ...r.activity,
            createActivity(
              "buyer",
              "RFQ awarded",
              `Purchase order ${poId} raised.`,
            ),
          ],
        }));
        break;
      }
      case "reject":
        if (!quoted) fail("Only active quotations can be closed.");
        saved = save(id, (r) => ({
          ...r,
          status: "not_awarded",
          decision: { at: now, note: "Awarded to another supplier." },
          activity: [
            ...r.activity,
            createActivity(
              "buyer",
              "RFQ closed",
              "Awarded to another supplier.",
            ),
          ],
        }));
        break;
      case "expire":
        saved = save(id, (r) => ({
          ...r,
          quoteBy: isoDateFromToday(-1),
          activity: [
            ...r.activity,
            createActivity(
              "system",
              "Deadline passed",
              "Simulated for the demo.",
            ),
          ],
        }));
        break;
    }

    return mockResolve(saved, 400);
  },

  /** Demo only: restore the original sample data. */
  demoReset(): void {
    rfqRecords = structuredClone(RFQS_MOCK);
  },
};
