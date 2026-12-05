import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  RfqBadgeTone,
  RfqDeliveryTerms,
  RfqDisplayStatus,
  RfqFilter,
  RfqPaymentTerms,
  RfqTaxRate,
} from "@/features/rfq/types";
import type { UploadRules } from "@/types/upload.types";
import { DOCUMENT_UPLOAD_RULES } from "@/utils/upload.utils";

export const RFQ_STATUS_META: Record<
  RfqDisplayStatus,
  { label: string; tone: RfqBadgeTone; headline: string; description: string }
> = {
  awaiting_quote: {
    label: "Awaiting quotation",
    tone: "danger",
    headline: "The buyer is waiting for your offer",
    description:
      "Review the requirement and submit your best quotation before the deadline.",
  },
  draft: {
    label: "Draft",
    tone: "amber",
    headline: "Your quotation is saved as a draft",
    description:
      "The buyer can't see drafts. Finish and submit before the deadline.",
  },
  submitted: {
    label: "Submitted",
    tone: "info",
    headline: "Quotation submitted",
    description:
      "The buyer has received your offer. You can revise or withdraw it until the deadline.",
  },
  under_review: {
    label: "Under review",
    tone: "warning",
    headline: "The buyer is evaluating offers",
    description:
      "Your quotation is being compared. You'll be notified of any counter-offer or decision.",
  },
  negotiation: {
    label: "Counter-offer",
    tone: "attention",
    headline: "The buyer sent a counter-offer",
    description:
      "Accept the target price, send a revised offer or keep your current quotation.",
  },
  awarded: {
    label: "Awarded",
    tone: "success",
    headline: "Congratulations — you won this RFQ",
    description: "A purchase order has been raised against your quotation.",
  },
  not_awarded: {
    label: "Not awarded",
    tone: "neutral",
    headline: "This RFQ was awarded to another supplier",
    description:
      "Thank you for quoting. Your offer stays in your history for reference.",
  },
  withdrawn: {
    label: "Withdrawn",
    tone: "neutral",
    headline: "You withdrew your quotation",
    description: "The buyer will not consider this offer.",
  },
  expired: {
    label: "Expired",
    tone: "neutral",
    headline: "The quotation deadline has passed",
    description:
      "This RFQ closed before a quotation was submitted. Actions are no longer available.",
  },
};

export const RFQ_FILTER_OPTIONS: readonly FilterOption<RfqFilter>[] = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(RFQ_STATUS_META) as RfqDisplayStatus[]).map((value) => ({
    value,
    label: RFQ_STATUS_META[value].label,
  })),
];

export const PAYMENT_TERM_OPTIONS: readonly FilterOption<RfqPaymentTerms>[] = [
  { value: "advance_50", label: "50% advance, 50% before dispatch" },
  { value: "before_dispatch", label: "100% before dispatch" },
  { value: "net_30", label: "30 days from invoice" },
  { value: "net_60", label: "60 days from invoice" },
];

export const DELIVERY_TERM_OPTIONS: readonly FilterOption<RfqDeliveryTerms>[] =
  [
    { value: "for_destination", label: "FOR destination (delivered)" },
    { value: "ex_works", label: "Ex-works (buyer collects)" },
    { value: "cif", label: "CIF (cost, insurance, freight)" },
  ];

export const TAX_RATE_OPTIONS: readonly FilterOption<RfqTaxRate>[] = [
  { value: "0", label: "0% (exempt)" },
  { value: "5", label: "5% GST" },
  { value: "12", label: "12% GST" },
  { value: "18", label: "18% GST" },
  { value: "28", label: "28% GST" },
];

export const RFQ_UNIT_OPTIONS: readonly FilterOption<string>[] = [
  { value: "pcs", label: "Pieces (pcs)" },
  { value: "sets", label: "Sets" },
  { value: "kg", label: "Kilograms (kg)" },
  { value: "m", label: "Metres (m)" },
  { value: "boxes", label: "Boxes" },
];

export const RFQ_CATEGORY_OPTIONS: readonly FilterOption<string>[] = [
  { value: "battery_components", label: "Battery components" },
  { value: "electronics", label: "Electronics" },
  { value: "assembly_materials", label: "Assembly materials" },
  { value: "packaging", label: "Packaging" },
  { value: "services", label: "Services" },
];

export const RFQ_ATTACHMENT_RULES: UploadRules = DOCUMENT_UPLOAD_RULES;

export const QUOTE_LIMITS = {
  maxUnitRate: 1_000_000_000,
  maxFreight: 100_000_000,
  maxLeadTimeDays: 365,
  maxValidityDays: 365,
  maxNotes: 2000,
} as const;

export const CREATE_RFQ_LIMITS = {
  minRequirement: 5,
  maxRequirement: 150,
  maxProductName: 120,
  maxSpecifications: 2000,
  maxQuantity: 10_000_000,
  maxBuyer: 80,
  maxDestination: 120,
} as const;

/** Show buyer-simulation controls (demo only). Hidden in production builds. */
export const SHOW_RFQ_DEMO_CONTROLS =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true";
