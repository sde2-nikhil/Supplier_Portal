import type {
  PoInvoice,
  PoInvoiceValues,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";

export type InvoiceStatus =
  | "under_review"
  | "correction_required"
  | "withdrawn"
  | "payment_scheduled"
  | "paid";

export type InvoiceFilter = "all" | InvoiceStatus;

export type InvoiceActionKey = "resubmit";

export type InvoiceDemoAction =
  | "invoice_approve"
  | "invoice_reject"
  | "invoice_expire"
  | "invoice_extend"
  | "payment_overdue"
  | "pay";

export interface InvoiceView {
  id: string;
  po: PurchaseOrderItem;
  invoice: PoInvoice;
  status: InvoiceStatus;
}

export interface InvoicePermissions {
  po: PoPermissions;
  canWithdraw: boolean;
  canResubmit: boolean;
  canRemind: boolean;
  paymentOverdue: boolean;
  lockedReason?: string;
}

export type InvoiceFormValues = Required<PoInvoiceValues>;

export interface CreateInvoiceValues extends InvoiceFormValues {
  purchaseOrderId: string;
}

export interface InvoiceOrderOption {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
}

export interface InvoiceActionFormProps {
  view: InvoiceView;
  permissions: InvoicePermissions;
  usedNumbers: ReadonlyMap<string, string>;
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export type InvoiceReturnStatus =
  "awaiting_response" | "under_review" | "resolved";

export interface InvoiceReturn {
  id: string;
  itemSummary: string;
  reason: string;
  purchaseOrderId: string;
  rejectedQuantity: number;
  unit: string;
  description: string;
  status: InvoiceReturnStatus;
  raisedDate?: string | null;
  creditNoteNumber?: string;
}

export interface CreditNoteInput {
  supplierCreditNoteNumber: string;
  amount: number;
  document: File;
}
