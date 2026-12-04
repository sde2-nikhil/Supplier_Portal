export type InvoiceStatus =
  "correction_required" | "under_review" | "partially_paid" | "paid";

export type InvoiceSubmissionType = "final" | "proforma" | "service";

export interface InvoiceSubmissionInput {
  supplierInvoiceNumber: string;
  invoiceDate: string;
  purchaseOrderId: string;
  amount: number;
  submissionType: InvoiceSubmissionType;
  relatedReference: string;
  document: File | null;
  notes: string;
}

export interface InvoiceDocumentUpdateInput {
  document: File;
  correctionSummary: string;
}

export type InvoiceFilter = "all" | InvoiceStatus;

export interface SupplierInvoice {
  id: string;
  supplierInvoiceNumber: string;
  purchaseOrderId: string;
  invoiceDate: string | null;
  amount: number | null;
  currency: string;
  status: InvoiceStatus;
  submissionReference?: string;
  paidAllocation?: number;
  bankConfirmation?: string;
  reviewNote?: string;
  submissionType?: InvoiceSubmissionType;
  relatedReference?: string;
  notes?: string;
}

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

export interface InvoicePageData {
  invoices: SupplierInvoice[];
  returns: InvoiceReturn[];
}

export type InvoiceReturnStatus =
  "awaiting_response" | "under_review" | "resolved";

export interface CreditNoteInput {
  supplierCreditNoteNumber: string;
  amount: number;
  document: File;
}
