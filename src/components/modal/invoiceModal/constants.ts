import type { InvoiceReturnStatus } from "@/features/invoice/types";

export const STATUS_INVOICE_RETURN_PRESENTATION = {
  awaiting_response: { label: "Awaiting response", tone: "danger" },
  under_review: { label: "Under review", tone: "info" },
  resolved: { label: "Resolved", tone: "success" },
} as const satisfies Record<
  InvoiceReturnStatus,
  { label: string; tone: "danger" | "info" | "success" }
>;
