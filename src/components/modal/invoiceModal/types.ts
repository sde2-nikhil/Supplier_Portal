import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type {
  CreditNoteInput,
  InvoiceDocumentUpdateInput,
  InvoiceReturn,
  InvoiceSubmissionInput,
  SupplierInvoice,
} from "@/features/invoice/types";

export interface InvoiceWorkflowModalProps {
  mode: "create" | "details";
  invoice?: SupplierInvoice;
  invoices: readonly SupplierInvoice[];
  purchaseOrders: readonly PurchaseOrderRow[];
  onClose: () => void;
  onCreate: (input: InvoiceSubmissionInput) => Promise<void>;
  onUpdate: (
    invoiceId: string,
    input: InvoiceDocumentUpdateInput,
  ) => Promise<void>;
  onViewStatement: () => void;
}

export type View = "create" | "details" | "update";
export type BusyAction = "create" | "update" | null;

export interface ReturnCreditModalProps {
  returnCase: InvoiceReturn;
  onClose: () => void;
  onRaiseQuery: () => void;
  onSubmitCreditNote: (input: CreditNoteInput) => Promise<void>;
}
