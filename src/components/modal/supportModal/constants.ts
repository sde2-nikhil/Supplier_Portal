import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  SupportTicketCategory,
  SupportTicketStatus,
} from "@/features/support/types";

export const CATEGORY_OPTIONS = [
  { value: "onboarding", label: "Onboarding" },
  { value: "catalogue", label: "Catalogue" },
  { value: "quotation", label: "Quotation" },
  { value: "order", label: "Order" },
  { value: "shipment", label: "Shipment" },
  { value: "invoice", label: "Invoice" },
  { value: "payment", label: "Payment" },
  { value: "account_statement", label: "Account statement" },
  { value: "portal_issue", label: "Portal issue" },
  { value: "return", label: "Return / credit adjustment" },
] as const satisfies readonly FilterOption<SupportTicketCategory>[];

export const SUPPORT_STATUS_PRESENTATION: Record<
  SupportTicketStatus,
  { label: string; tone: "attention" | "neutral" }
> = {
  awaiting_reply: { label: "Awaiting your reply", tone: "attention" },
  open: { label: "Open", tone: "neutral" },
  resolved: { label: "Resolved", tone: "neutral" },
};
