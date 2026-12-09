import { RECON_LIMITS } from "@/features/account-statement/constants";
import type {
  AccountStatementData,
  AccountTransaction,
  CreateReconValues,
  EscalateValues,
  ReconActivity,
  ReconDemoAction,
  ReconItem,
  ReconStatus,
  Reconciliation,
  ReplyValues,
  ReviewValues,
  TransactionView,
} from "@/features/account-statement/types";
import {
  buildStatement,
  createReconActivity,
  formatSigned,
  getReconPermissions,
  getTransactionView,
  isZero,
  parseSignedMoney,
  signedItemAmount,
  sortRecons,
  validateCreateRecon,
  validateEscalate,
  validateReply,
  validateReview,
  validateWithdrawReason,
} from "@/features/account-statement/utils";
import {
  poStore,
  purchaseOrdersService,
} from "@/features/purchase-order/purchaseOrders.service";
import { round2 } from "@/features/purchase-order/utils";
import {
  ACCOUNT_COMPANIES,
  ACCOUNT_CURRENCIES,
  ACCOUNT_TRANSACTIONS,
  DEFAULT_COMPANY_ID,
  DEFAULT_CURRENCY,
  RECON_SEEDS,
} from "@/mock/account-statement.mock";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { isoDateFromToday } from "@/utils/deadline.utils";

const { fail, wait } = poStore;

/* ------------------------------------------------------------------ */
/* In-memory store (replace with the finance API)                      */
/* ------------------------------------------------------------------ */

let ledger: AccountTransaction[] = structuredClone(ACCOUNT_TRANSACTIONS);

const snapshot = (): AccountStatementData => ({
  companies: structuredClone(ACCOUNT_COMPANIES),
  currencies: [...ACCOUNT_CURRENCIES],
  defaultCompanyId: DEFAULT_COMPANY_ID,
  defaultCurrency: DEFAULT_CURRENCY,
  transactions: structuredClone(ledger),
  reconciliations: structuredClone(records).sort(sortRecons),
});

let records: Reconciliation[] = RECON_SEEDS.map((seed) => {
  const company = ACCOUNT_COMPANIES.find((item) => item.id === seed.companyId);
  const arbBalance =
    buildStatement(
      { companies: ACCOUNT_COMPANIES, transactions: ACCOUNT_TRANSACTIONS },
      seed.companyId,
      seed.periodFrom,
      seed.periodTo,
    ).closingBalance ?? 0;
  const explained = seed.items.reduce((sum, item) => sum + item.amount, 0);
  return {
    ...structuredClone(seed),
    companyName: company?.name ?? "ARB",
    currency: DEFAULT_CURRENCY,
    arbBalance,
    supplierBalance: round2(arbBalance + explained),
  };
});

const firstError = (errors: object) => {
  const message = Object.values(errors).find(Boolean);
  if (message) fail("validation", String(message));
};

const find = (id: string): Reconciliation =>
  records.find((record) => record.id === id) ??
  fail("not_found", `Reconciliation ${id} could not be found.`);

const requireStatus = (
  record: Reconciliation,
  allowed: readonly ReconStatus[],
  message: string,
) => {
  if (!allowed.includes(record.status)) fail("invalid_state", message);
};

const nextId = (prefix: string, ids: readonly string[]) => {
  const max = ids.reduce((highest, id) => {
    const number = Number(id.match(/(\d+)$/)?.[1]);
    return id.startsWith(prefix) && Number.isSafeInteger(number)
      ? Math.max(highest, number)
      : highest;
  }, 0);
  return `${prefix}-${new Date().getFullYear()}-${String(max + 1).padStart(4, "0")}`;
};

type Change = { patch: Partial<Reconciliation>; activity?: ReconActivity[] };

const save = (
  id: string,
  expectedRevision: number | null,
  change: (record: Reconciliation) => Change,
): Reconciliation => {
  const current = structuredClone(find(id));
  if (expectedRevision !== null && current.revision !== expectedRevision)
    fail(
      "stale",
      "This reconciliation was updated since you opened it. Reload to see the latest version.",
    );
  const { patch, activity = [] } = change(current);
  const next: Reconciliation = {
    ...current,
    ...patch,
    activity: [...current.activity, ...activity],
    revision: current.revision + 1,
  };
  records = records.map((record) => (record.id === id ? next : record));
  return structuredClone(next);
};

/** Posts the agreed net change to the ledger as one adjustment entry. */
const postAdjustment = (record: Reconciliation, net: number) => {
  if (isZero(net)) return undefined;
  const id = nextId(
    "ADJ",
    ledger.map((item) => item.id),
  );
  ledger = [
    ...ledger,
    {
      id,
      companyId: record.companyId,
      date: getTodayIsoDate(),
      type: "adjustment",
      description: `Agreed on ${record.id}`,
      reference: id,
      debit: net < 0 ? Math.abs(net) : null,
      credit: net > 0 ? net : null,
      reconciliationId: record.id,
    },
  ];
  return id;
};

const resolve = (record: Reconciliation, net: number, title: string) => {
  const adjustmentId = postAdjustment(record, net);
  const at = new Date().toISOString();
  return {
    resolution: { at, net, adjustmentId },
    activity: createReconActivity(
      "system",
      title,
      adjustmentId
        ? `${adjustmentId} · ${formatSigned(net, record.currency)} posted to your statement`
        : "No change to the balance.",
    ),
  };
};

/* ------------------------------------------------------------------ */
/* Service                                                             */
/* ------------------------------------------------------------------ */

export const accountStatementService = {
  uploadDocument: purchaseOrdersService.uploadDocument,

  async getStatement(signal?: AbortSignal): Promise<AccountStatementData> {
    await wait(undefined, 650, signal);
    return snapshot();
  },

  async getTransaction(
    id: string,
    signal?: AbortSignal,
  ): Promise<TransactionView> {
    await wait(undefined, 450, signal);
    return (
      getTransactionView(snapshot(), id) ??
      fail("not_found", `Transaction ${id} could not be found.`)
    );
  },

  async confirmReceipt(id: string): Promise<TransactionView> {
    await wait(undefined, 600);
    const view =
      getTransactionView(snapshot(), id) ??
      fail("not_found", `Transaction ${id} could not be found.`);
    if (view.transaction.type !== "payment")
      fail("invalid_state", "Only payments can be confirmed as received.");
    if (view.transaction.receiptConfirmedAt)
      fail("invalid_state", "You already confirmed this payment.");
    if (view.openQuery)
      fail(
        "invalid_state",
        `This payment is under query in ${view.openQuery.id}. Settle the query first.`,
      );
    ledger = ledger.map((item) =>
      item.id === id
        ? { ...item, receiptConfirmedAt: new Date().toISOString() }
        : item,
    );
    return getTransactionView(snapshot(), id)!;
  },

  async getReconciliation(
    id: string,
    signal?: AbortSignal,
  ): Promise<Reconciliation> {
    await wait(undefined, 450, signal);
    return structuredClone(find(id));
  },

  async createReconciliation(
    values: CreateReconValues,
  ): Promise<Reconciliation> {
    await wait(undefined, 800);
    const data = snapshot();
    firstError(validateCreateRecon(values, { data }));

    const company = data.companies.find(
      (item) => item.id === values.companyId,
    )!;
    const arbBalance = buildStatement(
      data,
      company.id,
      values.periodFrom,
      values.periodTo,
    ).closingBalance!;
    const supplierBalance = parseSignedMoney(values.supplierBalance)!;
    const confirmation = values.kind === "confirmation";
    const id = nextId(
      "REC",
      records.map((record) => record.id),
    );
    const items: ReconItem[] = confirmation
      ? []
      : values.items.map((item, index) => ({
          id: `${id}-${index + 1}`,
          kind: item.kind,
          transactionId: item.transactionId || undefined,
          reference: item.reference.trim(),
          amount: signedItemAmount(item)!,
          note: item.note.trim() || undefined,
        }));
    const explained = items.reduce((sum, item) => sum + item.amount, 0);

    const created: Reconciliation = {
      id,
      companyId: company.id,
      companyName: company.name,
      currency: data.defaultCurrency,
      kind: values.kind,
      periodFrom: values.periodFrom,
      periodTo: values.periodTo,
      arbBalance,
      supplierBalance,
      items,
      note: values.note.trim(),
      documents: values.documents,
      createdAt: new Date().toISOString(),
      status: confirmation ? "confirmed" : "under_review",
      messages: [],
      activity: [
        createReconActivity(
          "supplier",
          confirmation ? "Balance confirmed" : "Difference reported",
          confirmation
            ? undefined
            : `${items.length} line${items.length === 1 ? "" : "s"} · ${formatSigned(explained, data.defaultCurrency)}`,
        ),
      ],
      revision: 1,
    };
    records = [created, ...records];
    return structuredClone(created);
  },

  async reply(
    id: string,
    values: ReplyValues,
    revision: number,
  ): Promise<Reconciliation> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      requireStatus(
        record,
        ["info_requested"],
        "ARB finance isn't waiting for a reply on this reconciliation.",
      );
      firstError(validateReply(values));
      return {
        patch: {
          status: "under_review",
          respondBy: undefined,
          messages: [
            ...record.messages,
            {
              id: `${id}-m${record.messages.length + 1}`,
              at: new Date().toISOString(),
              from: "supplier",
              text: values.text.trim(),
              documents: values.documents,
            },
          ],
        },
        activity: [
          createReconActivity(
            "supplier",
            "Reply sent",
            values.documents.length > 0
              ? `${values.documents.length} file${values.documents.length === 1 ? "" : "s"} attached`
              : undefined,
          ),
        ],
      };
    });
  },

  async reviewProposal(
    id: string,
    values: ReviewValues,
    revision: number,
  ): Promise<Reconciliation> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      requireStatus(
        record,
        ["proposal_sent"],
        "There is no proposal waiting for your answer.",
      );
      firstError(validateReview(values));
      const proposal = record.proposal!;
      const at = new Date().toISOString();

      if (values.outcome === "decline")
        return {
          patch: {
            status: "escalated",
            respondBy: undefined,
            proposal: { ...proposal, response: { outcome: "declined", at } },
            escalation: {
              reason: values.reason.trim(),
              documents: values.documents,
              at,
            },
          },
          activity: [
            createReconActivity(
              "supplier",
              "Proposal declined",
              "Sent to the ARB finance controller",
            ),
          ],
        };

      const { resolution, activity } = resolve(
        record,
        proposal.net,
        "Adjustment posted",
      );
      return {
        patch: {
          status: "resolved",
          respondBy: undefined,
          proposal: { ...proposal, response: { outcome: "accepted", at } },
          resolution,
        },
        activity: [
          createReconActivity("supplier", "Proposal accepted"),
          activity,
        ],
      };
    });
  },

  async escalate(
    id: string,
    values: EscalateValues,
    revision: number,
  ): Promise<Reconciliation> {
    await wait(undefined, 700);
    return save(id, revision, (record) => {
      if (!getReconPermissions(record).canEscalate)
        fail(
          "invalid_state",
          "This reconciliation can't be escalated any more.",
        );
      firstError(validateEscalate(values));
      return {
        patch: {
          status: "escalated",
          escalation: {
            reason: values.reason.trim(),
            documents: values.documents,
            at: new Date().toISOString(),
          },
        },
        activity: [
          createReconActivity(
            "supplier",
            "Escalated to the finance controller",
            `${values.documents.length} evidence file${values.documents.length === 1 ? "" : "s"}`,
          ),
        ],
      };
    });
  },

  async withdraw(
    id: string,
    reason: string,
    revision: number,
  ): Promise<Reconciliation> {
    await wait(undefined, 600);
    return save(id, revision, (record) => {
      if (!getReconPermissions(record).canWithdraw)
        fail("invalid_state", "This reconciliation can't be withdrawn now.");
      if (!validateWithdrawReason(reason))
        fail(
          "validation",
          `Give a reason of ${RECON_LIMITS.minReason}–${RECON_LIMITS.maxNote} characters.`,
        );
      return {
        patch: {
          status: "withdrawn",
          respondBy: undefined,
          withdrawReason: reason.trim(),
          closedAt: new Date().toISOString(),
        },
        activity: [createReconActivity("supplier", "Withdrawn", reason.trim())],
      };
    });
  },

  /** Demo only: simulates ARB finance so the whole flow can be walked. */
  async demoAction(
    id: string,
    action: ReconDemoAction,
  ): Promise<Reconciliation> {
    await wait(undefined, 500);
    return save(id, null, (record) => {
      const at = new Date().toISOString();
      switch (action) {
        case "request_info":
          requireStatus(record, ["under_review"], "Only cases under review.");
          return {
            patch: {
              status: "info_requested",
              respondBy: isoDateFromToday(RECON_LIMITS.replyDays),
              messages: [
                ...record.messages,
                {
                  id: `${id}-m${record.messages.length + 1}`,
                  at,
                  from: "finance",
                  text: "Please share the invoice copies and the GRN numbers for each line so we can trace them in our ledger.",
                  documents: [],
                },
              ],
            },
            activity: [
              createReconActivity("finance", "More information requested"),
            ],
          };

        case "propose": {
          requireStatus(record, ["under_review"], "Only cases under review.");
          const last = record.items.length - 1;
          const items = record.items.map((item, index): ReconItem => {
            if (record.items.length > 1 && index === last)
              return {
                ...item,
                decision: {
                  outcome: "rejected",
                  amount: 0,
                  note: "We can't find this in our records. Escalate with proof if you disagree.",
                },
              };
            if (item.kind === "debit_disputed")
              return {
                ...item,
                decision: {
                  outcome: "partial",
                  amount: round2(item.amount / 2),
                  note: "Half the deduction was a genuine quality claim.",
                },
              };
            return {
              ...item,
              decision: { outcome: "accepted", amount: item.amount },
            };
          });
          const net = round2(
            items.reduce((sum, item) => sum + (item.decision?.amount ?? 0), 0),
          );
          return {
            patch: {
              status: "proposal_sent",
              respondBy: isoDateFromToday(RECON_LIMITS.proposalDays),
              items,
              proposal: {
                at,
                net,
                note: "We've matched your lines against our ledger. Here's what we can post.",
              },
            },
            activity: [
              createReconActivity(
                "finance",
                "Adjustment proposed",
                `${formatSigned(net, record.currency)} of ${formatSigned(getReconPermissions(record).explained, record.currency)} accepted`,
              ),
            ],
          };
        }

        case "close_no_change":
          requireStatus(
            record,
            ["under_review", "info_requested"],
            "Only open cases can be closed.",
          );
          return {
            patch: {
              status: "closed_no_change",
              respondBy: undefined,
              closedAt: at,
              closeNote:
                "We checked every line against our ledger and bank records. ARB's statement is correct for this period.",
              items: record.items.map((item) => ({
                ...item,
                decision: { outcome: "rejected", amount: 0 },
              })),
            },
            activity: [
              createReconActivity("finance", "Closed without a change"),
            ],
          };

        case "pass_deadline":
          requireStatus(
            record,
            ["info_requested", "proposal_sent"],
            "There's no reply deadline running.",
          );
          return {
            patch: { respondBy: isoDateFromToday(-1) },
            activity: [createReconActivity("system", "Reply deadline passed")],
          };

        case "deem_accepted": {
          requireStatus(record, ["proposal_sent"], "No proposal is open.");
          if (!getReconPermissions(record).deadlinePassed)
            fail("invalid_state", "The reply deadline hasn't passed yet.");
          const { resolution, activity } = resolve(
            record,
            record.proposal!.net,
            "Adjustment posted",
          );
          return {
            patch: {
              status: "resolved",
              respondBy: undefined,
              proposal: {
                ...record.proposal!,
                response: { outcome: "deemed", at },
              },
              resolution,
            },
            activity: [
              createReconActivity(
                "system",
                "Proposal deemed accepted",
                "No reply before the deadline",
              ),
              activity,
            ],
          };
        }

        case "approve_escalation": {
          requireStatus(record, ["escalated"], "Nothing is escalated.");
          const items = record.items.map((item) => ({
            ...item,
            decision: { outcome: "accepted" as const, amount: item.amount },
          }));
          const net = round2(items.reduce((sum, item) => sum + item.amount, 0));
          const { resolution, activity } = resolve(
            record,
            net,
            "Adjustment posted",
          );
          return {
            patch: {
              status: "resolved",
              items,
              resolution,
              escalation: {
                ...record.escalation!,
                outcome: "approved",
                decidedAt: at,
                note: "Your evidence supports every line. Posting the full difference.",
              },
            },
            activity: [
              createReconActivity("controller", "Escalation approved"),
              activity,
            ],
          };
        }

        case "reject_escalation":
          requireStatus(record, ["escalated"], "Nothing is escalated.");
          return {
            patch: {
              status: "closed_no_change",
              closedAt: at,
              closeNote:
                record.closeNote ??
                "The finance controller upheld ARB's ledger for this period.",
              escalation: {
                ...record.escalation!,
                outcome: "rejected",
                decidedAt: at,
                note: "The evidence doesn't show a valid PO amendment or bank failure. ARB's ledger stands.",
              },
            },
            activity: [
              createReconActivity("controller", "Escalation rejected"),
            ],
          };
      }
    });
  },
};
