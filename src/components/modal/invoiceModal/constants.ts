import type {
  InvoiceReturnStatus,
  InvoiceSubmissionType,
  SupplierInvoice,
} from "@/features/invoice/types";

export const SUBMISSION_OPTIONS = [
  { value: "final", label: "Final invoice" },
  { value: "proforma", label: "Proforma for advance" },
  { value: "service", label: "Service invoice" },
] as const satisfies readonly {
  value: InvoiceSubmissionType;
  label: string;
}[];

export const STATUS_PRESENTATION: Record<
  SupplierInvoice["status"],
  { label: string; tone: "warning" | "info" | "success" }
> = {
  correction_required: { label: "Correction required", tone: "warning" },
  under_review: { label: "Under review", tone: "info" },
  partially_paid: { label: "Partially paid", tone: "info" },
  paid: { label: "Paid", tone: "success" },
};

export const STATUS_INVOICE_RETURN_PRESENTATION = {
  awaiting_response: { label: "Awaiting response", tone: "attention" },
  under_review: { label: "Under review", tone: "info" },
  resolved: { label: "Resolved", tone: "success" },
} as const satisfies Record<
  InvoiceReturnStatus,
  { label: string; tone: "attention" | "info" | "success" }
>;
