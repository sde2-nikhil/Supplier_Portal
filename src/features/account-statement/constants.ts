import type { RecordStatusMeta, RecordTone } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  AccountTransactionType,
  ReconActionKey,
  ReconActor,
  ReconDirection,
  ReconFilter,
  ReconItemKind,
  ReconStatus,
  TransactionStatus,
} from "@/features/account-statement/types";

export const RECON_LIMITS = {
  minDetail: 20,
  minReason: 10,
  maxNote: 500,
  maxDetail: 1000,
  maxReference: 40,
  maxItems: 10,
  maxAmount: 100_000_000,
  replyDays: 5,
  proposalDays: 7,
  escalateDays: 7,
  defaultLookbackDays: 60,
} as const;

export const TRANSACTION_LABELS: Record<AccountTransactionType, string> = {
  purchase_invoice: "Purchase invoice",
  payment: "Payment",
  debit_note: "Debit note",
  adjustment: "Reconciliation adjustment",
};

export const TRANSACTION_STATUS_META: Record<
  TransactionStatus,
  { label: string; tone: RecordTone }
> = {
  unpaid: { label: "Unpaid", tone: "warning" },
  partially_paid: { label: "Partially paid", tone: "info" },
  overdue: { label: "Overdue", tone: "danger" },
  paid: { label: "Paid", tone: "success" },
  posted: { label: "Receipt not confirmed", tone: "amber" },
  receipt_confirmed: { label: "Receipt confirmed", tone: "success" },
  applied: { label: "Applied", tone: "neutral" },
  unapplied: { label: "Not yet applied", tone: "amber" },
};

export const RECON_STATUS_META: Record<ReconStatus, RecordStatusMeta> = {
  under_review: {
    label: "With ARB finance",
    tone: "info",
    headline: "ARB finance is checking your statement",
    description:
      "They compare each line with ARB's ledger and either propose an adjustment or ask you for more detail.",
  },
  info_requested: {
    label: "Reply needed",
    tone: "danger",
    headline: "ARB finance needs more information",
    description:
      "Answer their question and attach what they asked for so they can finish the review.",
  },
  proposal_sent: {
    label: "Review proposal",
    tone: "attention",
    headline: "ARB proposed an adjustment",
    description:
      "Check what finance accepted line by line. Accept to post it to your statement, or decline to escalate.",
  },
  escalated: {
    label: "Escalated",
    tone: "warning",
    headline: "With the ARB finance controller",
    description:
      "A senior reviewer is looking at your case and the evidence you sent. Their decision is final.",
  },
  resolved: {
    label: "Resolved",
    tone: "success",
    headline: "Difference resolved",
    description:
      "The agreed adjustment is posted to your account statement and the balances now match.",
  },
  closed_no_change: {
    label: "Closed — no change",
    tone: "neutral",
    headline: "ARB found its books correct",
    description: "No adjustment was posted for this period.",
  },
  confirmed: {
    label: "Balance confirmed",
    tone: "success",
    headline: "Balance confirmed",
    description:
      "Your books and ARB's agree for this period. Keep the confirmation for your audit file.",
  },
  withdrawn: {
    label: "Withdrawn",
    tone: "neutral",
    headline: "You withdrew this reconciliation",
    description: "Nothing was changed on your statement.",
  },
};

export const RECON_FILTER_OPTIONS: readonly FilterOption<ReconFilter>[] = [
  { value: "all", label: "All reconciliations" },
  { value: "action_needed", label: "Needs your action" },
  { value: "with_arb", label: "With ARB finance" },
  { value: "settled", label: "Resolved & confirmed" },
  { value: "closed", label: "Closed" },
];

export const RECON_FILTER_GROUPS: Record<
  Exclude<ReconFilter, "all" | "action_needed">,
  readonly ReconStatus[]
> = {
  with_arb: ["under_review", "escalated"],
  settled: ["resolved", "confirmed"],
  closed: ["closed_no_change", "withdrawn"],
};

export const OPEN_RECON_STATUSES: readonly ReconStatus[] = [
  "under_review",
  "info_requested",
  "proposal_sent",
  "escalated",
];

export const RECON_ITEM_KIND_OPTIONS: readonly {
  value: ReconItemKind;
  label: string;
  hint: string;
  direction: ReconDirection | null;
}[] = [
  {
    value: "invoice_missing",
    label: "Invoice missing in ARB's books",
    hint: "You raised an invoice that isn't on ARB's statement.",
    direction: "increase",
  },
  {
    value: "payment_not_received",
    label: "Payment not received",
    hint: "ARB shows a payment that never reached your bank.",
    direction: "increase",
  },
  {
    value: "debit_disputed",
    label: "Debit note disputed",
    hint: "You don't agree with a deduction ARB made.",
    direction: "increase",
  },
  {
    value: "amount_mismatch",
    label: "Amount differs",
    hint: "The entry exists on both sides with different amounts.",
    direction: null,
  },
  {
    value: "other",
    label: "Other difference",
    hint: "Anything else — explain it in the note.",
    direction: null,
  },
];

export const RECON_ACTOR_LABELS: Record<ReconActor, string> = {
  supplier: "You",
  finance: "ARB finance",
  controller: "ARB finance controller",
  system: "System",
};

export const RECON_ACTION_TITLES: Record<ReconActionKey, string> = {
  reply: "Reply to ARB finance",
  review: "Review the proposal",
  escalate: "Escalate the decision",
};

export const RECON_ACTION_KEYS = Object.keys(
  RECON_ACTION_TITLES,
) as readonly ReconActionKey[];

export const STATEMENT_ERROR =
  "We couldn't load the account statement. Check your connection and try again.";

export const RECON_LIST_ERROR =
  "We couldn't load your reconciliations. Check your connection and try again.";
