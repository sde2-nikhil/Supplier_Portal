import {
  poStore,
  purchaseOrdersService,
} from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoStatus,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { parseInteger, parseMoney } from "@/features/purchase-order/utils";
import { RETURN_LIMITS } from "@/features/returns/constants";
import type {
  CapaValues,
  CreateReturnValues,
  CreditNoteValues,
  DisputeValues,
  ReopenValues,
  ReplacementValues,
  RespondValues,
  ReturnActivity,
  ReturnCase,
  ReturnDemoAction,
  ReturnOrderOption,
  ReturnStatus,
} from "@/features/returns/types";
import {
  addDays,
  createReturnActivity,
  getClaimValue,
  getReturnPermissions,
  hasGoodsAtBuyer,
  needsCapa,
  reasonLabel,
  sortReturns,
  validateCapa,
  validateCancelReason,
  validateCreateReturn,
  validateCreditNote,
  validateDispute,
  validateReopen,
  validateReplacement,
  validateRespond,
} from "@/features/returns/utils";
import { RETURN_SEEDS, type ReturnSeed } from "@/mock/returns.mock";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { isoDateFromToday } from "@/utils/deadline.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";

const { fail, wait } = poStore;

const RECEIVED_STATUSES: readonly PoStatus[] = [
  "partially_received",
  "received",
  "invoice_pending",
  "invoiced",
  "payment_scheduled",
  "completed",
];

const snapshot = (po: PurchaseOrderItem | undefined) => ({
  product: po?.product ?? "Item details unavailable",
  unit: po?.unit ?? "pcs",
  currency: po?.currency ?? "INR",
  unitPrice: po?.unitPrice ?? 0,
  taxRate: po?.taxRate ?? 0,
  buyer: po?.buyer ?? "ARB Procurement",
});

const hydrate = (seed: ReturnSeed, orders: PurchaseOrderItem[]): ReturnCase => {
  const po = orders.find((order) => order.id === seed.purchaseOrderId);
  return {
    ...seed,
    ...snapshot(po),
    grnNumber: seed.grnNumber ?? po?.inspection?.grnNumber,
  };
};

let records: ReturnCase[] = (() => {
  const orders = poStore.all();
  return RETURN_SEEDS.map((seed) => hydrate(structuredClone(seed), orders));
})();

const firstError = (errors: object) => {
  const message = Object.values(errors).find(Boolean);
  if (message) fail("validation", String(message));
};

const find = (id: string): ReturnCase =>
  records.find((record) => record.id === id) ??
  fail("not_found", `Return case ${id} could not be found.`);

const locate = (id: string) => structuredClone(find(id));

const requireStatus = (
  record: ReturnCase,
  allowed: readonly ReturnStatus[],
  message: string,
) => {
  if (!allowed.includes(record.status)) fail("invalid_state", message);
};

const reference = (prefix: string) =>
  `${prefix}-${new Date().getFullYear()}-${String(Date.now() % 10_000).padStart(4, "0")}`;

const nextReturnId = () => {
  const max = records.reduce((highest, record) => {
    const number = Number(record.id.match(/(\d+)$/)?.[1]);
    return Number.isSafeInteger(number) ? Math.max(highest, number) : highest;
  }, 0);
  return `RET-${new Date().getFullYear()}-${String(max + 1).padStart(4, "0")}`;
};

const claimedOn = (poId: string, exceptId?: string) =>
  records
    .filter(
      (record) =>
        record.purchaseOrderId === poId &&
        record.id !== exceptId &&
        record.status !== "withdrawn",
    )
    .reduce((sum, record) => sum + record.quantity, 0);

const toOption = (po: PurchaseOrderItem): ReturnOrderOption => {
  const claimed = claimedOn(po.id);
  return {
    po,
    received: po.received,
    claimed,
    returnable: Math.max(0, po.received - claimed),
  };
};

/** Credit note numbers must be unique across every case. */
const assertUniqueCreditNote = (number: string, ownId: string) => {
  const clean = number.trim().toLowerCase();
  const clash = records.find(
    (record) =>
      (record.creditNote?.number.toLowerCase() === clean &&
        record.id !== ownId) ||
      record.rejectedCreditNoteNumbers.some(
        (rejected) => rejected.toLowerCase() === clean,
      ),
  );
  if (clash)
    fail(
      "validation",
      `Credit note ${number.trim()} was already used on ${clash.id}. Issue a new number.`,
    );
};

const capaFor = (record: ReturnCase) =>
  needsCapa(record.reason) && !record.capa
    ? { dueDate: isoDateFromToday(RETURN_LIMITS.capaDays) }
    : record.capa;

type Change = { patch: Partial<ReturnCase>; activity?: ReturnActivity };

const save = (
  id: string,
  expectedRevision: number | null,
  change: (record: ReturnCase) => Change,
): ReturnCase => {
  const current = locate(id);
  if (expectedRevision !== null && current.revision !== expectedRevision)
    fail(
      "stale",
      "This return case was updated since you opened it. Reload to see the latest version.",
    );
  const { patch, activity } = change(current);
  const next: ReturnCase = {
    ...current,
    ...patch,
    activity: activity ? [...current.activity, activity] : current.activity,
    revision: current.revision + 1,
  };
  records = records.map((record) => (record.id === id ? next : record));
  return structuredClone(next);
};

const toCreditNote = (values: CreditNoteValues) => ({
  number: values.number.trim(),
  date: values.date,
  amount: parseMoney(values.amount)!,
  documents: values.documents,
  note: values.note.trim() || undefined,
  submittedAt: new Date().toISOString(),
  status: "submitted" as const,
});

export const returnsService = {
  uploadDocument: purchaseOrdersService.uploadDocument,

  async getReturns(signal?: AbortSignal): Promise<ReturnCase[]> {
    await wait(undefined, 650, signal);
    return structuredClone(records).sort(sortReturns);
  },

  async getReturn(id: string, signal?: AbortSignal): Promise<ReturnCase> {
    await wait(undefined, 450, signal);
    return locate(id);
  },

  async getReturnsForPo(
    poId: string,
    signal?: AbortSignal,
  ): Promise<ReturnCase[]> {
    await wait(undefined, 400, signal);
    return structuredClone(
      records.filter((record) => record.purchaseOrderId === poId),
    ).sort(sortReturns);
  },

  async getCreateOptions(signal?: AbortSignal): Promise<ReturnOrderOption[]> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return orders
      .filter((po) => po.received > 0 && RECEIVED_STATUSES.includes(po.status))
      .map(toOption);
  },

  async createReturn(values: CreateReturnValues): Promise<ReturnCase> {
    await wait(undefined, 700);
    const po = poStore
      .all()
      .find((order) => order.id === values.purchaseOrderId);
    const option =
      po && po.received > 0 && RECEIVED_STATUSES.includes(po.status)
        ? toOption(po)
        : undefined;
    if (po && !option)
      fail(
        "invalid_state",
        `${po.id} has no received goods yet, so nothing can be returned on it.`,
      );
    firstError(validateCreateReturn(values, option));

    const quantity = parseInteger(values.quantity)!;
    const buyerReported = values.raisedBy === "buyer";
    const created: ReturnCase = {
      id: nextReturnId(),
      purchaseOrderId: po!.id,
      ...snapshot(po),
      grnNumber: po!.inspection?.grnNumber,
      reason: values.reason,
      quantity,
      description: values.description.trim(),
      evidence: values.evidence,
      raisedBy: values.raisedBy,
      raisedAt: new Date().toISOString(),
      respondBy: isoDateFromToday(RETURN_LIMITS.respondDays),
      status: "awaiting_response",
      rejectedCreditNoteNumbers: [],
      activity: [
        createReturnActivity(
          "supplier",
          buyerReported ? "Return case logged" : "Self-report raised",
          `${formatQuantity(quantity, po!.unit)} · ${reasonLabel(values.reason)}${
            buyerReported ? " · reported by the buyer" : ""
          }`,
        ),
      ],
      revision: 1,
    };
    records = [created, ...records];
    return structuredClone(created);
  },

  async respond(
    id: string,
    values: RespondValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      requireStatus(
        record,
        ["awaiting_response"],
        "This case is no longer waiting for your response.",
      );
      firstError(validateRespond(values, record));
      const response = {
        resolution: values.resolution,
        disposition: hasGoodsAtBuyer(record.reason)
          ? values.disposition
          : undefined,
        note: values.note.trim() || undefined,
        at: new Date().toISOString(),
      };

      if (values.resolution === "replacement")
        return {
          patch: { status: "replacement_pending", response },
          activity: createReturnActivity(
            "supplier",
            "Replacement chosen",
            `${formatQuantity(record.quantity, record.unit)} to be re-shipped.`,
          ),
        };

      assertUniqueCreditNote(values.number, record.id);
      const creditNote = toCreditNote(values);
      return {
        patch: { status: "under_review", response, creditNote },
        activity: createReturnActivity(
          "supplier",
          "Credit note sent",
          `${creditNote.number} · ${formatCurrency(creditNote.amount, record.currency)}`,
        ),
      };
    });
  },

  async dispute(
    id: string,
    values: DisputeValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      if (!getReturnPermissions(record).canDispute)
        fail("invalid_state", "This claim can't be disputed any more.");
      firstError(validateDispute(values));
      return {
        patch: {
          status: "disputed",
          dispute: {
            reason: values.reason.trim(),
            documents: values.documents,
            at: new Date().toISOString(),
          },
        },
        activity: createReturnActivity(
          "supplier",
          "Claim disputed",
          `${values.documents.length} evidence file${values.documents.length === 1 ? "" : "s"} attached.`,
        ),
      };
    });
  },

  async submitCreditNote(
    id: string,
    values: CreditNoteValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      requireStatus(
        record,
        ["correction_required", "replacement_pending"],
        "A credit note can't be sent for this case right now.",
      );
      firstError(validateCreditNote(values, record));
      assertUniqueCreditNote(values.number, record.id);
      const switching = record.status === "replacement_pending";
      const creditNote = toCreditNote(values);
      return {
        patch: {
          status: "under_review",
          creditNote,
          response: {
            ...(record.response ?? { at: new Date().toISOString() }),
            resolution: "credit_note",
          },
        },
        activity: createReturnActivity(
          "supplier",
          switching ? "Switched to credit note" : "Credit note resent",
          `${creditNote.number} · ${formatCurrency(creditNote.amount, record.currency)}`,
        ),
      };
    });
  },

  async shipReplacement(
    id: string,
    values: ReplacementValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      requireStatus(
        record,
        ["replacement_pending"],
        "This case isn't waiting for a replacement shipment.",
      );
      firstError(validateReplacement(values));
      return {
        patch: {
          status: "replacement_in_transit",
          replacement: {
            quantity: record.quantity,
            transportMode: values.transportMode,
            carrier: values.carrier.trim(),
            trackingReference: values.trackingReference.trim(),
            dispatchDate: values.dispatchDate,
            expectedArrivalDate: values.expectedArrivalDate,
            note: values.note.trim() || undefined,
            dispatchedAt: new Date().toISOString(),
          },
        },
        activity: createReturnActivity(
          "supplier",
          "Replacement shipped",
          `${values.carrier.trim()} · ${values.trackingReference.trim()}`,
        ),
      };
    });
  },

  async submitCapa(
    id: string,
    values: CapaValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      if (!getReturnPermissions(record).canSubmitCapa || !record.capa)
        fail(
          "invalid_state",
          "Corrective action can't be sent for this case right now.",
        );
      firstError(validateCapa(values, record));
      const resend = !!record.capa!.submission;
      return {
        patch: {
          capa: {
            dueDate: record.capa!.dueDate,
            submission: {
              rootCause: values.rootCause.trim(),
              correctiveAction: values.correctiveAction.trim(),
              preventiveAction: values.preventiveAction.trim(),
              effectiveFrom: values.effectiveFrom,
              documents: values.documents,
              at: new Date().toISOString(),
            },
          },
        },
        activity: createReturnActivity(
          "supplier",
          resend ? "Corrective action resent" : "Corrective action sent",
        ),
      };
    });
  },

  async reopen(
    id: string,
    values: ReopenValues,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      if (!getReturnPermissions(record).canReopen)
        fail("invalid_state", "This case can't be reopened.");
      firstError(validateReopen(values));
      return {
        patch: {
          status: "reopened",
          reopen: {
            reason: values.reason.trim(),
            documents: values.documents,
            at: new Date().toISOString(),
          },
        },
        activity: createReturnActivity("supplier", "Case reopened"),
      };
    });
  },

  async cancel(
    id: string,
    reason: string,
    revision: number,
  ): Promise<ReturnCase> {
    await wait(undefined, 600);
    return save(id, revision, (record) => {
      if (!getReturnPermissions(record).canCancel)
        fail(
          "invalid_state",
          "Only your own self-reports that are still open can be cancelled.",
        );
      if (!validateCancelReason(reason))
        fail("validation", "Give a reason between 10 and 500 characters.");
      return {
        patch: {
          status: "withdrawn",
          cancelReason: reason.trim(),
          settlement: { outcome: "cancelled", at: new Date().toISOString() },
        },
        activity: createReturnActivity(
          "supplier",
          "Self-report cancelled",
          reason.trim(),
        ),
      };
    });
  },

  /** DEMO: what ARB quality, stores and finance do on their side. */
  async demoAction(id: string, action: ReturnDemoAction): Promise<ReturnCase> {
    await wait(undefined, 500);
    const today = getTodayIsoDate();
    const now = new Date().toISOString();

    return save(id, null, (record) => {
      const p = getReturnPermissions(record, today);
      const claim = getClaimValue(record);

      switch (action) {
        case "expire_response":
          if (record.status !== "awaiting_response" || p.responseOverdue)
            fail("invalid_state", "There's no open response deadline.");
          return {
            patch: { respondBy: isoDateFromToday(-1) },
            activity: createReturnActivity(
              "system",
              "Response deadline passed",
            ),
          };

        case "auto_debit": {
          if (!p.responseOverdue)
            fail(
              "invalid_state",
              "The buyer can only debit after the response deadline.",
            );
          const debit = reference("DN");
          return {
            patch: {
              status: "resolved",
              settlement: {
                outcome: "debit_note",
                at: now,
                amount: claim,
                reference: debit,
                note: "No response before the deadline — the full claim was debited.",
              },
              capa: capaFor(record),
            },
            activity: createReturnActivity(
              "finance",
              "Debit note raised",
              `${debit} · ${formatCurrency(claim, record.currency)}`,
            ),
          };
        }

        case "uphold_claim":
          requireStatus(record, ["disputed"], "There's no open dispute.");
          return {
            patch: {
              status: "awaiting_response",
              respondBy: addDays(today, RETURN_LIMITS.upheldExtensionDays),
              dispute: {
                ...record.dispute!,
                outcome: "upheld",
                buyerNote:
                  "We re-checked the retained samples and the claim stands.",
                decidedAt: now,
              },
            },
            activity: createReturnActivity(
              "quality",
              "Dispute rejected — claim upheld",
              `Respond within ${RETURN_LIMITS.upheldExtensionDays} days.`,
            ),
          };

        case "withdraw_claim":
          requireStatus(record, ["disputed"], "There's no open dispute.");
          return {
            patch: {
              status: "withdrawn",
              dispute: {
                ...record.dispute!,
                outcome: "withdrawn",
                buyerNote:
                  "Your evidence checks out. We've withdrawn the claim.",
                decidedAt: now,
              },
              settlement: { outcome: "claim_withdrawn", at: now },
            },
            activity: createReturnActivity(
              "quality",
              "Claim withdrawn",
              "Dispute accepted.",
            ),
          };

        case "approve_credit": {
          requireStatus(record, ["under_review"], "No credit note to approve.");
          const adjustment = reference("ADJ");
          return {
            patch: {
              status: "resolved",
              creditNote: {
                ...record.creditNote!,
                status: "approved",
                reviewedAt: now,
              },
              settlement: {
                outcome: "credit_posted",
                at: now,
                amount: record.creditNote!.amount,
                reference: adjustment,
              },
              capa: capaFor(record),
            },
            activity: createReturnActivity(
              "finance",
              "Credit posted",
              `${adjustment} · ${formatCurrency(record.creditNote!.amount, record.currency)}`,
            ),
          };
        }

        case "reject_credit":
          requireStatus(record, ["under_review"], "No credit note to reject.");
          return {
            patch: {
              status: "correction_required",
              creditNote: {
                ...record.creditNote!,
                status: "rejected",
                rejectionReason:
                  "The credit note doesn't quote our PO number. Reissue it with the PO and GRN references.",
                reviewedAt: now,
              },
              rejectedCreditNoteNumbers: [
                ...record.rejectedCreditNoteNumbers,
                record.creditNote!.number,
              ],
            },
            activity: createReturnActivity(
              "finance",
              "Credit note returned",
              "PO number missing.",
            ),
          };

        case "receive_replacement":
          requireStatus(
            record,
            ["replacement_in_transit"],
            "No replacement is on the way.",
          );
          return {
            patch: {
              status: "resolved",
              replacement: { ...record.replacement!, receivedAt: now },
              settlement: { outcome: "replaced", at: now },
              capa: capaFor(record),
            },
            activity: createReturnActivity(
              "buyer",
              "Replacement received",
              formatQuantity(record.quantity, record.unit),
            ),
          };

        case "accept_capa":
        case "rework_capa": {
          if (!record.capa?.submission || record.capa.review)
            fail(
              "invalid_state",
              "No corrective action is waiting for review.",
            );
          const rework = action === "rework_capa";
          return {
            patch: {
              capa: {
                ...record.capa!,
                dueDate: rework ? addDays(today, 7) : record.capa!.dueDate,
                review: {
                  outcome: rework ? "rework" : "accepted",
                  note: rework
                    ? "The root cause stops at 'operator error'. Show why the process allowed it."
                    : undefined,
                  at: now,
                },
              },
            },
            activity: createReturnActivity(
              "quality",
              rework
                ? "Corrective action needs rework"
                : "Corrective action accepted",
            ),
          };
        }

        case "accept_reopen":
        case "decline_reopen": {
          requireStatus(record, ["reopened"], "There's no reopen request.");
          const accept = action === "accept_reopen";
          return {
            patch: {
              status: "resolved",
              reopen: {
                ...record.reopen!,
                outcome: accept ? "accepted" : "declined",
                buyerNote: accept
                  ? "Agreed — finance posted a corrected adjustment."
                  : "We checked the settlement and it stands as posted.",
                decidedAt: now,
              },
              settlement: accept
                ? {
                    ...record.settlement!,
                    reference: reference("ADJ"),
                    note: "Corrected after the case was reopened.",
                  }
                : record.settlement,
            },
            activity: createReturnActivity(
              "buyer",
              accept ? "Reopen accepted" : "Reopen declined",
            ),
          };
        }
      }
    });
  },
};
