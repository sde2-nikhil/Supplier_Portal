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
  { label: string; tone: "danger" | "info" | "success" }
> = {
  awaiting_reply: { label: "Awaiting your reply", tone: "danger" },
  open: { label: "Open", tone: "info" },
  resolved: { label: "Resolved", tone: "success" },
};
