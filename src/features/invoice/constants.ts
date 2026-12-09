import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  InvoiceActionKey,
  InvoiceFilter,
  InvoiceStatus,
} from "@/features/invoice/types";

export const INVOICE_STATUS_META: Record<InvoiceStatus, RecordStatusMeta> = {
  under_review: {
    label: "Under review",
    tone: "info",
    headline: "Finance is reviewing your invoice",
    description:
      "They match it with the purchase order and goods receipt (3-way match). Most reviews finish within 2 working days.",
  },
  correction_required: {
    label: "Correction required",
    tone: "danger",
    headline: "Finance returned this invoice",
    description:
      "Fix what they flagged and re-issue it with a new invoice number before the invoice deadline.",
  },
  withdrawn: {
    label: "Withdrawn",
    tone: "neutral",
    headline: "You withdrew this invoice",
    description:
      "Finance stopped reviewing it. Submit a corrected invoice before the invoice deadline to get paid.",
  },
  payment_scheduled: {
    label: "Payment scheduled",
    tone: "success",
    headline: "Approved — payment is scheduled",
    description:
      "The buyer pays on the due date per the purchase order's payment terms.",
  },
  paid: {
    label: "Paid",
    tone: "success",
    headline: "Paid in full",
    description:
      "The payment was released. Reconcile it with the bank reference in your account statement.",
  },
};

export const INVOICE_FILTER_OPTIONS: readonly FilterOption<InvoiceFilter>[] = [
  { value: "all", label: "All invoices" },
  { value: "correction_required", label: "Correction required" },
  { value: "under_review", label: "Under review" },
  { value: "payment_scheduled", label: "Payment scheduled" },
  { value: "paid", label: "Paid" },
  { value: "withdrawn", label: "Withdrawn" },
];

export const INVOICE_ACTION_TITLES: Record<InvoiceActionKey, string> = {
  resubmit: "Re-issue invoice",
};

export const INVOICE_ACTOR_LABELS: Record<string, string> = {
  buyer: "Buyer finance",
  supplier: "You",
  system: "System",
};

export const INVOICE_ACTIVITY_PATTERN =
  /invoice|payment|quality check|credit note|reminder/i;

export const INVOICE_NOTE_MAX = 500;
