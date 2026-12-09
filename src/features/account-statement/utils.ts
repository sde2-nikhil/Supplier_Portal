import type { RecordStatusMeta } from "@/components/record/types";
import {
  OPEN_RECON_STATUSES,
  RECON_ACTION_KEYS,
  RECON_FILTER_GROUPS,
  RECON_FILTER_OPTIONS,
  RECON_ITEM_KIND_OPTIONS,
  RECON_LIMITS,
  RECON_STATUS_META,
  TRANSACTION_LABELS,
  TRANSACTION_STATUS_META,
} from "@/features/account-statement/constants";
import type {
  AccountStatementData,
  AccountTransaction,
  CreateReconValues,
  EscalateValues,
  ReconActionKey,
  ReconActivity,
  ReconActor,
  ReconFilter,
  ReconItemErrors,
  ReconItemKind,
  ReconItemValues,
  ReconPermissions,
  ReconStatus,
  Reconciliation,
  ReplyValues,
  ReviewValues,
  SettlementLine,
  StatementResult,
  StatementRow,
  TransactionStatus,
  TransactionView,
} from "@/features/account-statement/types";
import type { FieldErrors } from "@/features/purchase-order/types";
import { parseMoney, round2 } from "@/features/purchase-order/utils";
import type { UploadedFile } from "@/types/upload.types";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime, isoDateFromToday } from "@/utils/deadline.utils";
import {
  buildTextDocument,
  downloadCsv,
  downloadFile,
  downloadTextFile,
  sanitizeFileName,
} from "@/utils/download.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";

export { isValidIsoDate };

/* ------------------------------------------------------------------ */
/* Basics                                                              */
/* ------------------------------------------------------------------ */

export const safeAmount = (value: number | null | undefined): number =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

/** Signed effect on the balance ARB owes you: credits add, debits subtract. */
export const netAmount = (transaction: AccountTransaction) =>
  safeAmount(transaction.credit) - safeAmount(transaction.debit);

export const isZero = (value: number) => Math.abs(value) < 0.005;

export const addDays = (isoDate: string, days: number) =>
  isoDateFromToday(days, new Date(`${isoDate}T12:00:00`));

const dateOnly = (iso: string) => iso.slice(0, 10);

/** "+$420.00" / "−$60.00" — always shows the direction. */
export const formatSigned = (value: number, currency: string) =>
  isZero(value)
    ? formatCurrency(0, currency)
    : `${value > 0 ? "+" : "−"}${formatCurrency(Math.abs(value), currency)}`;

export const transactionLabel = (type: AccountTransaction["type"]) =>
  TRANSACTION_LABELS[type] ?? "Other transaction";

export const transactionStatusMeta = (status: TransactionStatus) =>
  TRANSACTION_STATUS_META[status] ?? {
    label: "Unknown",
    tone: "neutral" as const,
  };

export const itemKindLabel = (kind: ReconItemKind) =>
  RECON_ITEM_KIND_OPTIONS.find((option) => option.value === kind)?.label ??
  kind;

let activitySeq = 0;
export const createReconActivity = (
  actor: ReconActor,
  title: string,
  description?: string,
): ReconActivity => ({
  id: `rec-act-${Date.now().toString(36)}-${++activitySeq}`,
  at: new Date().toISOString(),
  actor,
  title,
  description,
});

export const getDefaultPeriod = (today = getTodayIsoDate()) => ({
  from: addDays(today, -RECON_LIMITS.defaultLookbackDays),
  to: today,
});

/* ------------------------------------------------------------------ */
/* Statement                                                           */
/* ------------------------------------------------------------------ */

const byDate = (a: AccountTransaction, b: AccountTransaction) =>
  (a.date ?? "").localeCompare(b.date ?? "") || a.id.localeCompare(b.id);

export const buildStatement = (
  data: Pick<AccountStatementData, "companies" | "transactions">,
  companyId: string | undefined,
  from: string,
  to: string,
): StatementResult => {
  const company = data.companies.find((item) => item.id === companyId);
  const own = data.transactions.filter(
    (transaction) => transaction.companyId === company?.id,
  );
  const valid = own
    .filter((transaction) => isValidIsoDate(transaction.date))
    .sort(byDate);
  const invalidRange = Boolean(from && to && from > to);

  const empty: StatementResult = {
    company,
    openingBalance: null,
    rows: [],
    credits: 0,
    debits: 0,
    closingBalance: null,
    invalidDateCount: own.length - valid.length,
    latestDate: valid[valid.length - 1]?.date ?? null,
  };
  if (!company || invalidRange) return empty;

  const openingBalance = round2(
    safeAmount(company.openingBalance) +
      valid
        .filter((transaction) => from && (transaction.date ?? "") < from)
        .reduce((sum, transaction) => sum + netAmount(transaction), 0),
  );

  let running = openingBalance;
  const rows: StatementRow[] = valid
    .filter(
      (transaction) =>
        (!from || (transaction.date ?? "") >= from) &&
        (!to || (transaction.date ?? "") <= to),
    )
    .map((transaction) => {
      running = round2(running + netAmount(transaction));
      return { ...transaction, runningPayable: running };
    });

  return {
    ...empty,
    openingBalance,
    rows,
    credits: round2(rows.reduce((sum, row) => sum + safeAmount(row.credit), 0)),
    debits: round2(rows.reduce((sum, row) => sum + safeAmount(row.debit), 0)),
    closingBalance: running,
  };
};

export const downloadStatementCsv = (
  result: StatementResult,
  currency: string,
  from: string,
  to: string,
) => {
  if (result.openingBalance === null || result.closingBalance === null)
    return false;

  return downloadCsv(
    [
      [
        "Date",
        "Reference",
        "Transaction",
        "Details",
        "Debit",
        "Credit",
        "Running payable",
      ],
      ...result.rows.map((row) => [
        row.date,
        row.reference,
        transactionLabel(row.type),
        row.description,
        row.debit,
        row.credit,
        row.runningPayable,
      ]),
      [],
      ["Company", result.company?.name ?? ""],
      ["Opening balance", result.openingBalance],
      ["Period credits", result.credits],
      ["Period debits", result.debits],
      ["Closing payable", result.closingBalance],
      ["Currency", currency],
    ],
    `account-statement-${from || "start"}-${to || "end"}.csv`,
  );
};

/* ------------------------------------------------------------------ */
/* Transaction details                                                 */
/* ------------------------------------------------------------------ */

const daysBetween = (from: string, to: string) =>
  Math.max(
    0,
    Math.round(
      (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
        86_400_000,
    ),
  );

export const isReconOpen = (status: ReconStatus) =>
  OPEN_RECON_STATUSES.includes(status);

export const getTransactionView = (
  data: AccountStatementData,
  id: string,
  today = getTodayIsoDate(),
): TransactionView | null => {
  const transaction = data.transactions.find((item) => item.id === id);
  if (!transaction) return null;

  const company = data.companies.find(
    (item) => item.id === transaction.companyId,
  );
  const siblings = data.transactions.filter(
    (item) => item.companyId === transaction.companyId,
  );
  const amount = Math.abs(netAmount(transaction));
  const queries = data.reconciliations.filter((record) =>
    record.items.some((item) => item.transactionId === id),
  );

  let status: TransactionStatus = "applied";
  let settled = 0;
  let outstanding = 0;
  let daysOverdue = 0;
  let lines: SettlementLine[] = [];

  switch (transaction.type) {
    case "purchase_invoice": {
      const payments = siblings.flatMap((item) =>
        item.type === "payment"
          ? (item.allocations ?? [])
              .filter(
                (allocation) => allocation.reference === transaction.reference,
              )
              .map((allocation) => ({
                id: item.id,
                reference: item.reference,
                label: "Payment",
                date: item.date,
                amount: safeAmount(allocation.amount),
              }))
          : [],
      );
      const debits = siblings
        .filter(
          (item) =>
            item.type === "debit_note" &&
            item.appliedTo === transaction.reference,
        )
        .map((item) => ({
          id: item.id,
          reference: item.reference,
          label: "Debit note",
          date: item.date,
          amount: safeAmount(item.debit),
        }));
      lines = [...payments, ...debits].sort((a, b) =>
        (a.date ?? "").localeCompare(b.date ?? ""),
      );
      settled = round2(lines.reduce((sum, line) => sum + line.amount, 0));
      outstanding = round2(Math.max(0, amount - settled));
      const due = transaction.dueDate;
      if (isZero(outstanding)) status = "paid";
      else if (due && isValidIsoDate(due) && due < today) {
        status = "overdue";
        daysOverdue = daysBetween(due, today);
      } else status = settled > 0 ? "partially_paid" : "unpaid";
      break;
    }
    case "payment": {
      lines = (transaction.allocations ?? []).map((allocation) => {
        const invoice = siblings.find(
          (item) =>
            item.type === "purchase_invoice" &&
            item.reference === allocation.reference,
        );
        return {
          id: invoice?.id ?? null,
          reference: allocation.reference,
          label: invoice?.description || "Invoice",
          date: invoice?.date ?? null,
          amount: safeAmount(allocation.amount),
        };
      });
      settled = round2(lines.reduce((sum, line) => sum + line.amount, 0));
      outstanding = round2(Math.max(0, amount - settled));
      status = transaction.receiptConfirmedAt ? "receipt_confirmed" : "posted";
      break;
    }
    case "debit_note": {
      const invoice = siblings.find(
        (item) =>
          item.type === "purchase_invoice" &&
          item.reference === transaction.appliedTo,
      );
      lines = transaction.appliedTo
        ? [
            {
              id: invoice?.id ?? null,
              reference: transaction.appliedTo,
              label: invoice?.description || "Invoice",
              date: invoice?.date ?? null,
              amount,
            },
          ]
        : [];
      settled = lines.length > 0 ? amount : 0;
      outstanding = round2(amount - settled);
      status = transaction.appliedTo ? "applied" : "unapplied";
      break;
    }
    case "adjustment":
      status = "applied";
      break;
  }

  return {
    transaction,
    company,
    currency: data.defaultCurrency || "USD",
    status,
    amount,
    settled,
    outstanding,
    daysOverdue,
    lines,
    openQuery: queries.find((record) => isReconOpen(record.status)),
    pastQueries: queries.filter((record) => !isReconOpen(record.status)),
  };
};

/** What a "raise a query" on this entry pre-fills in the new reconciliation. */
export const queryKindFor = (
  transaction: AccountTransaction,
): ReconItemKind => {
  switch (transaction.type) {
    case "payment":
      return "payment_not_received";
    case "debit_note":
      return "debit_disputed";
    default:
      return "amount_mismatch";
  }
};

/* ------------------------------------------------------------------ */
/* Reconciliation rules                                                */
/* ------------------------------------------------------------------ */

const UNKNOWN_META: RecordStatusMeta = {
  label: "Unknown status",
  tone: "neutral",
  headline: "We can't show this reconciliation's status",
  description: "Reload the page. If it persists, contact support.",
};

export const getReconStatusMeta = (status: ReconStatus): RecordStatusMeta =>
  RECON_STATUS_META[status] ?? UNKNOWN_META;

export const reconTitle = (record: Pick<Reconciliation, "kind">) =>
  record.kind === "confirmation"
    ? "Balance confirmation"
    : "Balance difference";

export const formatPeriod = (from: string, to: string) =>
  `${formatDate(from)} – ${formatDate(to)}`;

export const isReconActionKey = (
  value: string | undefined,
): value is ReconActionKey =>
  value !== undefined &&
  (RECON_ACTION_KEYS as readonly string[]).includes(value);

export const isReconFilter = (value: string | null): value is ReconFilter =>
  RECON_FILTER_OPTIONS.some((option) => option.value === value);

export const getReconPermissions = (
  record: Reconciliation,
  today = getTodayIsoDate(),
): ReconPermissions => {
  const { status } = record;
  const difference = round2(record.supplierBalance - record.arbBalance);
  const explained = round2(
    record.items.reduce((sum, item) => sum + item.amount, 0),
  );
  const waiting = status === "info_requested" || status === "proposal_sent";

  const escalateUntil =
    status === "closed_no_change" && record.closedAt && !record.escalation
      ? addDays(dateOnly(record.closedAt), RECON_LIMITS.escalateDays)
      : null;
  const canEscalate = !!escalateUntil && today <= escalateUntil;
  const canReply = status === "info_requested";
  const canReview = status === "proposal_sent";

  let lockedReason: string | undefined;
  if (status === "confirmed")
    lockedReason =
      "This balance is confirmed. Start a new reconciliation for a later period.";
  else if (status === "resolved")
    lockedReason =
      "This difference is resolved and posted. It can't be changed.";
  else if (status === "withdrawn")
    lockedReason = "You withdrew this reconciliation.";
  else if (status === "closed_no_change" && !canEscalate)
    lockedReason = record.escalation
      ? "The finance controller's decision is final."
      : `The escalation window closed on ${formatDate(escalateUntil)}.`;

  return {
    difference,
    explained,
    unexplained: round2(difference - explained),
    isOpen: isReconOpen(status),
    canReply,
    canReview,
    canEscalate,
    canWithdraw:
      status === "under_review" ||
      status === "info_requested" ||
      status === "proposal_sent",
    deadlinePassed: waiting && !!record.respondBy && record.respondBy < today,
    escalateUntil,
    needsAction: canReply || canReview,
    lockedReason,
  };
};

export const getReconActionAvailability = (
  action: ReconActionKey,
  record: Reconciliation,
  p: ReconPermissions,
): { allowed: boolean; reason: string } => {
  const allowed = {
    reply: p.canReply,
    review: p.canReview,
    escalate: p.canEscalate,
  }[action];
  if (allowed) return { allowed, reason: "" };

  const label = getReconStatusMeta(record.status).label.toLowerCase();
  const fail = (reason: string) => ({ allowed: false, reason });

  switch (action) {
    case "reply":
      if (record.status === "under_review")
        return fail(
          "ARB finance hasn't asked you anything. They'll reply here if they need more.",
        );
      break;
    case "review":
      if (record.proposal?.response)
        return fail("You already answered this proposal.");
      if (
        record.status === "under_review" ||
        record.status === "info_requested"
      )
        return fail("ARB finance hasn't sent a proposal yet.");
      break;
    case "escalate":
      if (record.escalation)
        return fail(
          "This case was already escalated once. The controller's decision is final.",
        );
      if (record.status !== "closed_no_change")
        return fail(
          "You can escalate only when ARB closes a reconciliation without a change.",
        );
      break;
  }
  return fail(
    p.lockedReason ??
      `This isn't available while the reconciliation is "${label}".`,
  );
};

type Progress = {
  steps: string[];
  current: number;
  failed: boolean;
  label?: string;
};

export const getReconProgress = (
  record: Reconciliation,
  p: ReconPermissions,
): Progress => {
  if (record.kind === "confirmation")
    return {
      steps: ["Period chosen", "Balances compared", "Confirmed"],
      current: record.status === "confirmed" ? 3 : 1,
      failed: record.status === "withdrawn",
      label: "Withdrawn",
    };

  const escalated = !!record.escalation;
  const steps = [
    "Submitted",
    "ARB review",
    escalated ? "Escalation" : "Your agreement",
    "Posted",
  ];
  switch (record.status) {
    case "under_review":
      return { steps, current: 1, failed: false };
    case "info_requested":
      return p.deadlinePassed
        ? { steps, current: 1, failed: true, label: "Reply overdue" }
        : { steps, current: 1, failed: false };
    case "proposal_sent":
      return p.deadlinePassed
        ? { steps, current: 2, failed: true, label: "Reply overdue" }
        : { steps, current: 2, failed: false };
    case "escalated":
      return { steps, current: 2, failed: false };
    case "resolved":
    case "confirmed":
      return { steps, current: steps.length, failed: false };
    case "closed_no_change":
      return escalated
        ? { steps, current: 2, failed: true, label: "Upheld" }
        : { steps, current: 1, failed: true, label: "No change" };
    case "withdrawn":
      return { steps, current: 1, failed: true, label: "Withdrawn" };
  }
};

export const getReconNextSteps = (
  record: Reconciliation,
  p: ReconPermissions,
): string[] => {
  switch (record.status) {
    case "under_review":
      return [
        "ARB finance matches each line against ARB's ledger, usually within 3 working days.",
        "They'll either propose an adjustment or ask you for more detail.",
        "Raised by mistake? Withdraw it while it's under review.",
      ];
    case "info_requested":
      return [
        p.deadlinePassed
          ? "Your reply is overdue — finance may close the case without a change."
          : `Reply by ${formatDate(record.respondBy)}.`,
        "Attach bank statements, invoice copies or delivery proof they asked for.",
      ];
    case "proposal_sent":
      return [
        p.deadlinePassed
          ? "Your reply is overdue — ARB may post the proposal as accepted."
          : `Accept or decline by ${formatDate(record.respondBy)}.`,
        "Accepting posts the adjustment to your statement straight away.",
        "Declining sends the case to the finance controller with your reasons.",
      ];
    case "escalated":
      return [
        "The finance controller reviews the case and your evidence.",
        "Their decision is final and posts to your statement if approved.",
      ];
    case "resolved":
      return [
        "Check the adjustment on your account statement.",
        "Update your own books with the same entry so future statements match.",
      ];
    case "closed_no_change":
      return p.canEscalate
        ? [
            "Read ARB's explanation below.",
            `Still disagree? Escalate by ${formatDate(p.escalateUntil)} with supporting evidence.`,
          ]
        : ["No further action is possible on this reconciliation."];
    case "confirmed":
      return [
        "Download the confirmation for your auditors.",
        "Confirm again at the end of the next period.",
      ];
    case "withdrawn":
      return ["Nothing more is needed. Start a new reconciliation any time."];
  }
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const SIGNED_MONEY = /^-?\d+(\.\d{1,2})?$/;

export const parseSignedMoney = (value: string): number | null => {
  const clean = value.trim().replace(/,/g, "").replace(/^−/, "-");
  if (!SIGNED_MONEY.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isFinite(parsed) ? parsed : null;
};

const checkText = (
  value: string,
  min: number,
  max: number,
  tooShort: string,
): string | undefined => {
  const length = value.trim().length;
  if (length < min) return tooShort;
  if (length > max) return `Keep it under ${max} characters.`;
  return undefined;
};

export const signedItemAmount = (item: ReconItemValues): number | null => {
  const amount = parseMoney(item.amount);
  if (amount === null) return null;
  return item.direction === "increase" ? amount : -amount;
};

const overlaps = (aFrom: string, aTo: string, bFrom: string, bTo: string) =>
  aFrom <= bTo && bFrom <= aTo;

export interface CreateReconContext {
  data: AccountStatementData;
  today?: string;
}

export const findOverlappingOpenRecon = (
  data: AccountStatementData,
  companyId: string,
  from: string,
  to: string,
) =>
  data.reconciliations.find(
    (record) =>
      record.companyId === companyId &&
      isReconOpen(record.status) &&
      overlaps(record.periodFrom, record.periodTo, from, to),
  );

export const validateReconItems = (
  items: readonly ReconItemValues[],
  data: AccountStatementData,
): Record<string, ReconItemErrors> => {
  const result: Record<string, ReconItemErrors> = {};
  const seen = new Set<string>();

  for (const item of items) {
    const errors: ReconItemErrors = {};
    const reference = item.reference.trim();
    if (reference.length < 2)
      errors.reference = "Enter the document number or pick an entry.";
    else if (reference.length > RECON_LIMITS.maxReference)
      errors.reference = `Keep it under ${RECON_LIMITS.maxReference} characters.`;

    if (item.transactionId) {
      if (seen.has(item.transactionId))
        errors.reference = "This entry is already on another line.";
      seen.add(item.transactionId);
      const open = data.reconciliations.find(
        (record) =>
          isReconOpen(record.status) &&
          record.items.some(
            (line) => line.transactionId === item.transactionId,
          ),
      );
      if (open) errors.reference = `Already under query in ${open.id}.`;
    }

    const amount = parseMoney(item.amount);
    if (amount === null || amount <= 0)
      errors.amount = "Enter the amount, e.g. 420.00.";
    else if (amount > RECON_LIMITS.maxAmount)
      errors.amount = "That amount looks too large.";

    if (item.note.trim().length > RECON_LIMITS.maxNote)
      errors.note = `Keep it under ${RECON_LIMITS.maxNote} characters.`;
    if (Object.values(errors).some(Boolean)) result[item.key] = errors;
  }
  return result;
};

export const validateCreateRecon = (
  values: CreateReconValues,
  { data, today = getTodayIsoDate() }: CreateReconContext,
): FieldErrors<CreateReconValues> => {
  const errors: FieldErrors<CreateReconValues> = {};
  const company = data.companies.find((item) => item.id === values.companyId);
  if (!company) errors.companyId = "Choose the ARB company account.";

  if (!isValidIsoDate(values.periodFrom))
    errors.periodFrom = "Pick the first day of the period.";
  else if (!isValidIsoDate(values.periodTo))
    errors.periodTo = "Pick the last day of the period.";
  else if (values.periodFrom > values.periodTo)
    errors.periodFrom = "The start date must be on or before the end date.";
  else if (values.periodTo > today)
    errors.periodTo = "The period can't end in the future.";
  else if (values.periodFrom < addDays(values.periodTo, -366))
    errors.periodFrom = "Keep the period within 12 months.";
  else if (company && values.kind === "confirmation") {
    const open = findOverlappingOpenRecon(
      data,
      company.id,
      values.periodFrom,
      values.periodTo,
    );
    if (open)
      errors.periodFrom = `${open.id} is still open for an overlapping period. Settle it before confirming the balance.`;
  }

  const supplier = parseSignedMoney(values.supplierBalance);
  const statement =
    company && !errors.periodFrom && !errors.periodTo
      ? buildStatement(data, company.id, values.periodFrom, values.periodTo)
      : null;
  const arb = statement?.closingBalance ?? null;

  if (supplier === null)
    errors.supplierBalance =
      "Enter the closing balance from your books, e.g. 4800.00.";
  else if (Math.abs(supplier) > RECON_LIMITS.maxAmount)
    errors.supplierBalance = "That balance looks too large.";
  else if (arb !== null) {
    const difference = round2(supplier - arb);
    if (values.kind === "confirmation" && !isZero(difference))
      errors.supplierBalance = `Your balance differs from ARB's by ${formatSigned(difference, data.defaultCurrency)}. Choose “Report a difference” instead.`;
    if (values.kind === "difference" && isZero(difference))
      errors.supplierBalance =
        "Your balance matches ARB's. Choose “Confirm balance” instead.";
  }

  if (values.kind === "difference") {
    if (values.items.length === 0)
      errors.items = "Add at least one line that explains the difference.";
    else if (values.items.length > RECON_LIMITS.maxItems)
      errors.items = `Add up to ${RECON_LIMITS.maxItems} lines.`;
    else if (Object.keys(validateReconItems(values.items, data)).length > 0)
      errors.items = "Fix the highlighted lines.";

    const note = checkText(
      values.note,
      RECON_LIMITS.minDetail,
      RECON_LIMITS.maxDetail,
      "Summarise the difference for ARB finance (20+ characters).",
    );
    if (note) errors.note = note;
    if (values.documents.length === 0)
      errors.documents = "Attach your ledger extract for this period.";
  } else if (values.note.trim().length > RECON_LIMITS.maxDetail) {
    errors.note = `Keep it under ${RECON_LIMITS.maxDetail} characters.`;
  }
  return errors;
};

export const validateReply = (
  values: ReplyValues,
): FieldErrors<ReplyValues> => {
  const text = checkText(
    values.text,
    RECON_LIMITS.minDetail,
    RECON_LIMITS.maxDetail,
    "Answer ARB's question (20+ characters).",
  );
  return text ? { text } : {};
};

export const validateReview = (
  values: ReviewValues,
): FieldErrors<ReviewValues> => {
  if (values.outcome === "accept") return {};
  const reason = checkText(
    values.reason,
    RECON_LIMITS.minDetail,
    RECON_LIMITS.maxDetail,
    "Explain what you disagree with (20+ characters).",
  );
  return reason ? { reason } : {};
};

export const validateEscalate = (
  values: EscalateValues,
): FieldErrors<EscalateValues> => {
  const errors: FieldErrors<EscalateValues> = {};
  const reason = checkText(
    values.reason,
    RECON_LIMITS.minDetail,
    RECON_LIMITS.maxDetail,
    "Explain why ARB's decision is wrong (20+ characters).",
  );
  if (reason) errors.reason = reason;
  if (values.documents.length === 0)
    errors.documents =
      "Attach evidence — bank statement, invoice copy or delivery proof.";
  return errors;
};

export const validateWithdrawReason = (reason: string) => {
  const length = reason.trim().length;
  return length >= RECON_LIMITS.minReason && length <= RECON_LIMITS.maxNote;
};

/* ------------------------------------------------------------------ */
/* Lists                                                               */
/* ------------------------------------------------------------------ */

const STATUS_PRIORITY: Record<ReconStatus, number> = {
  info_requested: 0,
  proposal_sent: 1,
  under_review: 2,
  escalated: 3,
  closed_no_change: 4,
  resolved: 5,
  confirmed: 6,
  withdrawn: 7,
};

export const sortRecons = (a: Reconciliation, b: Reconciliation) =>
  (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99) ||
  b.createdAt.localeCompare(a.createdAt);

export const matchesReconFilter = (
  record: Reconciliation,
  filter: ReconFilter,
  today = getTodayIsoDate(),
) => {
  if (filter === "all") return true;
  if (filter === "action_needed")
    return getReconPermissions(record, today).needsAction;
  return RECON_FILTER_GROUPS[filter].includes(record.status);
};

export const matchesReconSearch = (record: Reconciliation, query: string) =>
  !query ||
  [
    record.id,
    record.companyName,
    reconTitle(record),
    getReconStatusMeta(record.status).label,
    record.resolution?.adjustmentId ?? "",
    ...record.items.map((item) => item.reference),
  ].some((text) => text.toLocaleLowerCase().includes(query));

/* ------------------------------------------------------------------ */
/* Downloads                                                           */
/* ------------------------------------------------------------------ */

export const downloadReconDocument = (
  record: Pick<Reconciliation, "id">,
  file: UploadedFile,
) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample document "${file.name}" for reconciliation ${record.id}.\r\nThe real file is served by the finance API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const downloadReconSummary = (record: Reconciliation) => {
  const p = getReconPermissions(record);
  const money = (value: number) => formatCurrency(value, record.currency);
  return downloadTextFile(
    buildTextDocument(`${reconTitle(record)} ${record.id}`, [
      {
        rows: [
          ["ARB company", record.companyName],
          ["Period", formatPeriod(record.periodFrom, record.periodTo)],
          ["Balance per ARB", money(record.arbBalance)],
          ["Balance per your books", money(record.supplierBalance)],
          ["Difference", formatSigned(p.difference, record.currency)],
          ["Status", getReconStatusMeta(record.status).label],
          ["Raised", formatIstDateTime(record.createdAt)],
        ],
      },
      ...(record.items.length > 0
        ? [
            {
              heading: "Lines",
              rows: record.items.map(
                (item) =>
                  [
                    `${itemKindLabel(item.kind)} · ${item.reference}`,
                    `${formatSigned(item.amount, record.currency)}${
                      item.decision
                        ? ` → ${item.decision.outcome} ${formatSigned(item.decision.amount, record.currency)}`
                        : ""
                    }`,
                  ] as const,
              ),
            },
          ]
        : []),
      ...(record.resolution
        ? [
            {
              heading: "Resolution",
              rows: [
                ["Posted", formatIstDateTime(record.resolution.at)],
                [
                  "Net adjustment",
                  formatSigned(record.resolution.net, record.currency),
                ],
                ["Adjustment entry", record.resolution.adjustmentId ?? "None"],
              ] as const,
            },
          ]
        : []),
    ]),
    `${sanitizeFileName(record.id)}-reconciliation.txt`,
  );
};

export const transactionTitle = (view: TransactionView) => {
  const { transaction, amount, currency } = view;
  switch (transaction.type) {
    case "purchase_invoice":
      return `Invoice ${transaction.description || transaction.reference}`;
    case "payment":
      return `Payment of ${formatCurrency(amount, currency)}`;
    case "debit_note":
      return `Debit note of ${formatCurrency(amount, currency)}`;
    default:
      return `Adjustment of ${formatSigned(netAmount(transaction), currency)}`;
  }
};

export const downloadTransactionSummary = (view: TransactionView) => {
  const { transaction: t, currency } = view;
  const money = (value: number) => formatCurrency(value, currency);
  return downloadTextFile(
    buildTextDocument(`${transactionLabel(t.type)} ${t.reference}`, [
      {
        rows: [
          ["ARB company", view.company?.name ?? ""],
          ["Date", formatDate(t.date)],
          ["Details", t.description],
          ["Amount", money(view.amount)],
          ["Effect on balance", formatSigned(netAmount(t), currency)],
          ["Status", transactionStatusMeta(view.status).label],
          ["Due date", t.dueDate ? formatDate(t.dueDate) : ""],
          ["Bank reference", t.bankReference ?? ""],
        ],
      },
      ...(view.lines.length > 0
        ? [
            {
              heading: "Settlement",
              rows: view.lines.map(
                (line) =>
                  [
                    `${line.label} · ${line.reference}`,
                    money(line.amount),
                  ] as const,
              ),
            },
          ]
        : []),
    ]),
    `${sanitizeFileName(t.reference || t.id)}-summary.txt`,
  );
};

export const getTransactionProgress = (
  view: TransactionView,
): Progress | null => {
  switch (view.transaction.type) {
    case "purchase_invoice": {
      const steps = ["Booked by ARB", "Payment due", "Paid"];
      if (view.status === "paid") return { steps, current: 3, failed: false };
      if (view.status === "overdue")
        return { steps, current: 1, failed: true, label: "Overdue" };
      return { steps, current: 1, failed: false };
    }
    case "payment": {
      const steps = ["Posted by ARB", "Allocated", "Receipt confirmed"];
      if (view.status === "receipt_confirmed")
        return { steps, current: 3, failed: false };
      return {
        steps,
        current: view.lines.length > 0 ? 2 : 1,
        failed: !!view.openQuery,
        label: view.openQuery ? "Under query" : undefined,
      };
    }
    default:
      return null;
  }
};

/* ------------------------------------------------------------------ */
/* Create presets                                                      */
/* ------------------------------------------------------------------ */

let itemSeq = 0;
export const emptyReconItem = (
  kind: ReconItemKind = "invoice_missing",
): ReconItemValues => ({
  key: `line-${Date.now().toString(36)}-${++itemSeq}`,
  kind,
  transactionId: "",
  reference: "",
  direction:
    RECON_ITEM_KIND_OPTIONS.find((option) => option.value === kind)
      ?.direction ?? "increase",
  amount: "",
  note: "",
});

export interface ReconPresetInput {
  txn: string | null;
  company: string | null;
  from: string | null;
  to: string | null;
}

/** Turns ?txn=&company=&from=&to= into safe starting values for the form. */
export const buildReconPreset = (
  data: AccountStatementData,
  input: ReconPresetInput,
  today = getTodayIsoDate(),
) => {
  const warnings: string[] = [];
  const transaction = input.txn
    ? data.transactions.find((item) => item.id === input.txn)
    : undefined;
  if (input.txn && !transaction)
    warnings.push(
      `We couldn't find ${input.txn} on your statement. Add the lines yourself below.`,
    );
  if (transaction?.type === "adjustment")
    warnings.push(
      "Adjustments are the result of a reconciliation, so they can't be queried again. Report a new difference instead.",
    );

  const openQuery = transaction
    ? data.reconciliations.find(
        (record) =>
          isReconOpen(record.status) &&
          record.items.some((item) => item.transactionId === transaction.id),
      )
    : undefined;

  const companyId =
    transaction?.companyId ??
    data.companies.find((item) => item.id === input.company)?.id ??
    data.companies.find((item) => item.id === data.defaultCompanyId)?.id ??
    data.companies[0]?.id ??
    "";

  const defaults = getDefaultPeriod(today);
  let to =
    isValidIsoDate(input.to) && input.to <= today ? input.to : defaults.to;
  let from = isValidIsoDate(input.from) ? input.from : defaults.from;
  if (from > to) from = addDays(to, -RECON_LIMITS.defaultLookbackDays);
  if (transaction && isValidIsoDate(transaction.date)) {
    if (transaction.date < from) from = transaction.date;
    if (transaction.date > to) to = today;
  }

  const usable =
    !!transaction &&
    !openQuery &&
    transaction.type !== "adjustment" &&
    isValidIsoDate(transaction.date);
  const kind = usable ? queryKindFor(transaction) : "invoice_missing";
  const items: ReconItemValues[] = usable
    ? [
        {
          ...emptyReconItem(kind),
          transactionId: transaction.id,
          reference: transaction.reference,
          amount:
            kind === "amount_mismatch"
              ? ""
              : String(Math.abs(netAmount(transaction))),
        },
      ]
    : [];

  return {
    transaction,
    openQuery,
    warnings,
    initial: {
      kind: input.txn ? "difference" : "confirmation",
      companyId,
      periodFrom: from,
      periodTo: to,
      supplierBalance: "",
      items,
      note: "",
      documents: [],
    } satisfies CreateReconValues as CreateReconValues,
  };
};
