import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  PoActionKey,
  PoActor,
  PoChangeField,
  PoDeclineCategory,
  PoDisplayStatus,
  PoFilter,
  PoStatus,
} from "@/features/purchase-order/types";
import type { TransportMode } from "@/features/shipment/types";
import type { UploadRules } from "@/types/upload.types";
import { DOCUMENT_UPLOAD_RULES } from "@/utils/upload.utils";

export const PO_STATUS_META: Record<PoDisplayStatus, RecordStatusMeta> = {
  awaiting_acceptance: {
    label: "Awaiting acceptance",
    tone: "danger",
    headline: "Confirm this purchase order",
    description:
      "Accept to lock in the delivery schedule, or decline / request a change before the deadline.",
  },
  change_requested: {
    label: "Change requested",
    tone: "amber",
    headline: "Waiting for the buyer to review your change",
    description:
      "Accept and decline are paused. The buyer will approve (with an amended PO) or reject your request.",
  },
  expired: {
    label: "Acceptance expired",
    tone: "neutral",
    headline: "The acceptance window has closed",
    description:
      "This order was not confirmed in time. Contact the buyer if you can still fulfil it.",
  },
  declined: {
    label: "Declined",
    tone: "neutral",
    headline: "You declined this order",
    description: "The buyer has been notified and may re-source it.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral",
    headline: "The buyer cancelled this order",
    description: "No further action is needed. Downloads stay available.",
  },
  in_progress: {
    label: "In progress",
    tone: "info",
    headline: "Order accepted — ship against it",
    description:
      "Create a shipment notice for each consignment you dispatch. You can ship in parts.",
  },
  partially_received: {
    label: "Partially received",
    tone: "info",
    headline: "Part of this order has been received",
    description:
      "Ship the remaining quantity before the delivery window closes.",
  },
  received: {
    label: "Quality check",
    tone: "warning",
    headline: "All goods received — quality check in progress",
    description:
      "The buyer is inspecting the goods and will issue a goods receipt note (GRN).",
  },
  invoice_pending: {
    label: "Invoice due",
    tone: "attention",
    headline: "Submit your invoice",
    description:
      "The GRN is ready. Upload your tax invoice for the accepted quantity before the deadline.",
  },
  invoiced: {
    label: "Invoice submitted",
    tone: "info",
    headline: "Invoice under review",
    description: "Finance is matching your invoice with the PO and GRN.",
  },
  payment_scheduled: {
    label: "Payment scheduled",
    tone: "success",
    headline: "Invoice approved — payment scheduled",
    description: "Payment will be released on the due date per the PO terms.",
  },
  completed: {
    label: "Completed",
    tone: "success",
    headline: "Order complete and paid",
    description:
      "Everything is settled. Download the order pack for your records.",
  },
};

export const PO_FILTER_OPTIONS: readonly FilterOption<PoFilter>[] = [
  { value: "all", label: "All orders" },
  { value: "to_acknowledge", label: "To acknowledge" },
  { value: "fulfilment", label: "In fulfilment" },
  { value: "settlement", label: "Invoice & payment" },
  { value: "closed", label: "Closed" },
];

export const PO_FILTER_GROUPS: Record<
  Exclude<PoFilter, "all">,
  readonly PoDisplayStatus[]
> = {
  to_acknowledge: ["awaiting_acceptance", "change_requested"],
  fulfilment: ["in_progress", "partially_received"],
  settlement: ["received", "invoice_pending", "invoiced", "payment_scheduled"],
  closed: ["completed", "declined", "cancelled", "expired"],
};

export const FULFILMENT_STATUSES: readonly PoStatus[] = [
  "in_progress",
  "partially_received",
];

export const PO_ACTOR_LABELS: Record<PoActor, string> = {
  buyer: "Buyer",
  supplier: "You",
  system: "System",
};

export const PO_ACTION_TITLES: Record<PoActionKey, string> = {
  accept: "Accept purchase order",
  decline: "Decline purchase order",
  change: "Request a change",
  shipment: "Create shipment notice",
  invoice: "Submit invoice",
};

export const PO_ACTION_KEYS = Object.keys(
  PO_ACTION_TITLES,
) as readonly PoActionKey[];

export const CHANGE_FIELD_OPTIONS: readonly FilterOption<PoChangeField>[] = [
  { value: "deliveryDate", label: "Delivery date" },
  { value: "quantity", label: "Quantity" },
  { value: "price", label: "Unit price" },
  { value: "other", label: "Other terms" },
];

export const DECLINE_CATEGORY_OPTIONS: readonly FilterOption<PoDeclineCategory>[] =
  [
    { value: "capacity", label: "No production capacity" },
    { value: "price", label: "Price not viable" },
    { value: "lead_time", label: "Can't meet the delivery date" },
    { value: "specification", label: "Specification mismatch" },
    { value: "other", label: "Other" },
  ];

export const TRANSPORT_OPTIONS: readonly FilterOption<TransportMode>[] = [
  { value: "road", label: "Road" },
  { value: "air", label: "Air" },
  { value: "sea", label: "Sea" },
  { value: "rail", label: "Rail" },
  { value: "other", label: "Other" },
];

export const PAYMENT_TERM_DAY_OPTIONS: readonly FilterOption<string>[] = [
  { value: "0", label: "Immediate on approval" },
  { value: "15", label: "15 days from invoice" },
  { value: "30", label: "30 days from invoice" },
  { value: "45", label: "45 days from invoice" },
  { value: "60", label: "60 days from invoice" },
];

export const PO_TAX_RATE_OPTIONS: readonly FilterOption<string>[] = [
  { value: "0", label: "0% GST" },
  { value: "5", label: "5% GST" },
  { value: "12", label: "12% GST" },
  { value: "18", label: "18% GST" },
  { value: "28", label: "28% GST" },
];

export const PO_UNIT_OPTIONS: readonly FilterOption<string>[] = [
  { value: "pcs", label: "Pieces (pcs)" },
  { value: "sets", label: "Sets" },
  { value: "kg", label: "Kilograms (kg)" },
  { value: "m", label: "Metres (m)" },
  { value: "boxes", label: "Boxes" },
];

export const PO_DOCUMENT_RULES: UploadRules = DOCUMENT_UPLOAD_RULES;

export const SHIP_GRACE_DAYS = 7;
export const INVOICE_WINDOW_DAYS = 15;

export const PO_LIMITS = {
  minReason: 10,
  maxReason: 500,
  maxNote: 500,
  maxCarrier: 120,
  maxTracking: 100,
  maxPackages: 9999,
  maxProduct: 120,
  maxBuyer: 80,
  maxDestination: 160,
  maxQuantity: 1_000_000,
  maxUnitPrice: 10_000_000,
} as const;

export const SHOW_PO_DEMO_CONTROLS =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true";
