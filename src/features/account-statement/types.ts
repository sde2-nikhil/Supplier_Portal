import type { UploadedFile } from "@/types/upload.types";

export type AccountTransactionType =
  "purchase_invoice" | "payment" | "debit_note" | "adjustment";

export interface AccountCompany {
  id: string;
  name: string;
  openingBalance: number;
}

export interface PaymentAllocation {
  reference: string;
  amount: number;
}

export interface AccountTransaction {
  id: string;
  companyId: string;
  date: string | null;
  type: AccountTransactionType;
  description: string;
  reference: string;
  debit: number | null;
  credit: number | null;

  dueDate?: string;
  purchaseOrderId?: string;
  allocations?: PaymentAllocation[];
  bankReference?: string;
  receiptConfirmedAt?: string;
  appliedTo?: string;
  returnId?: string;
  reconciliationId?: string;
}

export interface AccountStatementData {
  companies: AccountCompany[];
  currencies: string[];
  defaultCompanyId: string;
  defaultCurrency: string;
  transactions: AccountTransaction[];
  reconciliations: Reconciliation[];
}

export interface StatementRow extends AccountTransaction {
  runningPayable: number;
}

export interface StatementResult {
  company: AccountCompany | undefined;
  openingBalance: number | null;
  rows: StatementRow[];
  credits: number;
  debits: number;
  closingBalance: number | null;
  invalidDateCount: number;
  latestDate: string | null;
}

export type TransactionStatus =
  | "unpaid"
  | "partially_paid"
  | "overdue"
  | "paid"
  | "posted"
  | "receipt_confirmed"
  | "applied"
  | "unapplied";

export interface SettlementLine {
  id: string | null;
  reference: string;
  label: string;
  date: string | null;
  amount: number;
}

export interface TransactionView {
  transaction: AccountTransaction;
  company: AccountCompany | undefined;
  currency: string;
  status: TransactionStatus;
  amount: number;
  settled: number;
  outstanding: number;
  daysOverdue: number;
  lines: SettlementLine[];
  openQuery: Reconciliation | undefined;
  pastQueries: Reconciliation[];
}

export type ReconKind = "confirmation" | "difference";

export type ReconStatus =
  | "under_review"
  | "info_requested"
  | "proposal_sent"
  | "escalated"
  | "resolved"
  | "closed_no_change"
  | "confirmed"
  | "withdrawn";

export type ReconFilter =
  "all" | "action_needed" | "with_arb" | "settled" | "closed";

export type ReconItemKind =
  | "invoice_missing"
  | "payment_not_received"
  | "amount_mismatch"
  | "debit_disputed"
  | "other";

export type ReconDirection = "increase" | "decrease";

export type ReconActor = "supplier" | "finance" | "controller" | "system";

export type ReconActionKey = "reply" | "review" | "escalate";

export type ReconDemoAction =
  | "request_info"
  | "propose"
  | "close_no_change"
  | "pass_deadline"
  | "deem_accepted"
  | "approve_escalation"
  | "reject_escalation";

export interface ReconActivity {
  id: string;
  at: string;
  actor: ReconActor;
  title: string;
  description?: string;
}

export interface ReconItem {
  id: string;
  kind: ReconItemKind;
  transactionId?: string;
  reference: string;
  amount: number;
  note?: string;
  decision?: {
    outcome: "accepted" | "partial" | "rejected";
    amount: number;
    note?: string;
  };
}

export interface ReconMessage {
  id: string;
  at: string;
  from: "supplier" | "finance" | "controller";
  text: string;
  documents: UploadedFile[];
}

export interface ReconProposal {
  at: string;
  note: string;
  net: number;
  response?: { outcome: "accepted" | "declined" | "deemed"; at: string };
}

export interface ReconEscalation {
  reason: string;
  documents: UploadedFile[];
  at: string;
  outcome?: "approved" | "rejected";
  note?: string;
  decidedAt?: string;
}

export interface ReconResolution {
  at: string;
  net: number;
  adjustmentId?: string;
  note?: string;
}

export interface Reconciliation {
  id: string;
  companyId: string;
  companyName: string;
  currency: string;
  kind: ReconKind;
  periodFrom: string;
  periodTo: string;
  arbBalance: number;
  supplierBalance: number;
  items: ReconItem[];
  note: string;
  documents: UploadedFile[];
  createdAt: string;

  status: ReconStatus;
  respondBy?: string;
  messages: ReconMessage[];
  proposal?: ReconProposal;
  escalation?: ReconEscalation;
  resolution?: ReconResolution;
  closedAt?: string;
  closeNote?: string;
  withdrawReason?: string;

  activity: ReconActivity[];
  revision: number;
}

export interface ReconPermissions {
  difference: number;
  explained: number;
  unexplained: number;
  isOpen: boolean;
  canReply: boolean;
  canReview: boolean;
  canEscalate: boolean;
  canWithdraw: boolean;
  deadlinePassed: boolean;
  escalateUntil: string | null;
  needsAction: boolean;
  lockedReason?: string;
}

export interface ReconItemValues {
  key: string;
  kind: ReconItemKind;
  transactionId: string;
  reference: string;
  direction: ReconDirection;
  amount: string;
  note: string;
}

export type ReconItemErrors = Partial<
  Record<"reference" | "amount" | "note", string>
>;

export interface CreateReconValues {
  kind: ReconKind;
  companyId: string;
  periodFrom: string;
  periodTo: string;
  supplierBalance: string;
  items: ReconItemValues[];
  note: string;
  documents: UploadedFile[];
}

export interface ReplyValues {
  text: string;
  documents: UploadedFile[];
}

export interface ReviewValues {
  outcome: "accept" | "decline";
  reason: string;
  documents: UploadedFile[];
}

export interface EscalateValues {
  reason: string;
  documents: UploadedFile[];
}

export interface ReconActionFormProps {
  record: Reconciliation;
  permissions: ReconPermissions;
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export type ReconBusyKey = "withdraw" | ReconDemoAction | null;
