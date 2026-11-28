import type { FilterOption } from "@/components/ui/FilterSelect";
import type { RfqItem, RfqPaymentTerms } from "@/features/rfq/types";

export const paymentOptions: readonly FilterOption<RfqPaymentTerms>[] = [
  { value: "advance_50", label: "50% advance, 50% before dispatch" },
  { value: "before_dispatch", label: "100% before dispatch" },
  { value: "net_30", label: "30 days from invoice" },
];

export const statusContent: Record<
  RfqItem["status"],
  { label: string; tone: "attention" | "neutral" }
> = {
  awaiting_quote: { label: "Awaiting quotation", tone: "attention" },
  draft: { label: "Draft", tone: "attention" },
  submitted: { label: "Submitted", tone: "neutral" },
};
