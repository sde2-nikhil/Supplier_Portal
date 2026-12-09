import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  GoodsDisposition,
  ReturnActionKey,
  ReturnActor,
  ReturnFilter,
  ReturnOutcome,
  ReturnReason,
  ReturnResolution,
  ReturnStatus,
} from "@/features/returns/types";

export const RETURN_LIMITS = {
  minReason: 10,
  minDetail: 20,
  maxReason: 1000,
  maxNote: 500,
  maxCreditNumber: 30,
  maxCarrier: 120,
  maxTracking: 60,
  respondDays: 7,
  upheldExtensionDays: 3,
  capaDays: 14,
  reopenDays: 30,
} as const;

export const RETURN_STATUS_META: Record<ReturnStatus, RecordStatusMeta> = {
  awaiting_response: {
    label: "Awaiting response",
    tone: "danger",
    headline: "The buyer is waiting for your response",
    description:
      "Settle with a credit note, ship replacements, or dispute the claim with evidence.",
  },
  disputed: {
    label: "Disputed",
    tone: "info",
    headline: "Dispute sent — the buyer is reviewing",
    description:
      "ARB quality will either withdraw the claim or uphold it. You'll be notified either way.",
  },
  replacement_pending: {
    label: "Ship replacement",
    tone: "amber",
    headline: "Ship the replacement goods",
    description:
      "Book the replacement dispatch so the buyer can plan receipt. Switch to a credit note if you can't ship.",
  },
  replacement_in_transit: {
    label: "Replacement shipped",
    tone: "info",
    headline: "Replacement on the way",
    description:
      "The case closes once the buyer's stores receive the replacement goods.",
  },
  under_review: {
    label: "Under review",
    tone: "info",
    headline: "Credit note with ARB finance",
    description:
      "Finance is checking the credit note against the claim. Approved credits post to your account statement.",
  },
  correction_required: {
    label: "Correction needed",
    tone: "danger",
    headline: "Finance returned your credit note",
    description:
      "Fix what finance flagged and send a new credit note. A rejected number can't be reused.",
  },
  reopened: {
    label: "Reopened",
    tone: "warning",
    headline: "Reopen request with the buyer",
    description:
      "The buyer is reviewing why you reopened this case. The original settlement stays in place until they decide.",
  },
  resolved: {
    label: "Resolved",
    tone: "success",
    headline: "Return case resolved",
    description: "The settlement is final and reflected on your statement.",
  },
  withdrawn: {
    label: "Closed",
    tone: "neutral",
    headline: "This case was closed without a settlement",
    description: "No credit, debit or replacement is due on this case.",
  },
};

export const RETURN_FILTER_OPTIONS: readonly FilterOption<ReturnFilter>[] = [
  { value: "all", label: "All cases" },
  { value: "action_needed", label: "Needs your action" },
  { value: "with_buyer", label: "With the buyer" },
  { value: "resolved", label: "Resolved" },
  { value: "withdrawn", label: "Closed" },
];

export const RETURN_FILTER_GROUPS: Record<
  Exclude<ReturnFilter, "all" | "action_needed">,
  readonly ReturnStatus[]
> = {
  with_buyer: [
    "disputed",
    "under_review",
    "replacement_in_transit",
    "reopened",
  ],
  resolved: ["resolved"],
  withdrawn: ["withdrawn"],
};

export const RETURN_REASON_OPTIONS: readonly FilterOption<ReturnReason>[] = [
  { value: "quality", label: "Quality rejection" },
  { value: "damaged", label: "Damaged in transit" },
  { value: "short_shipment", label: "Short shipment" },
  { value: "wrong_item", label: "Wrong item delivered" },
  { value: "excess", label: "Excess quantity" },
  { value: "other", label: "Other" },
];

export const RETURN_REASON_HINTS: Record<ReturnReason, string> = {
  quality:
    "Goods failed the buyer's inspection. Root cause & corrective action is required after settlement.",
  damaged:
    "Goods arrived damaged. Corrective action on packing is required after settlement.",
  short_shipment:
    "Fewer units arrived than invoiced. There are no goods to send back.",
  wrong_item:
    "A different item was delivered. Corrective action is required after settlement.",
  excess: "More units arrived than ordered. The extra goods come back to you.",
  other: "Describe the discrepancy in detail.",
};

export const CAPA_REASONS: readonly ReturnReason[] = [
  "quality",
  "damaged",
  "wrong_item",
];

export const NO_GOODS_REASONS: readonly ReturnReason[] = ["short_shipment"];

export const RESOLUTION_OPTIONS: readonly {
  value: ReturnResolution;
  label: string;
  description: string;
}[] = [
  {
    value: "credit_note",
    label: "Credit note",
    description: "Refund the claim value against your invoices.",
  },
  {
    value: "replacement",
    label: "Ship replacement",
    description: "Send new goods for the same quantity.",
  },
];

export const DISPOSITION_OPTIONS: readonly {
  value: GoodsDisposition;
  label: string;
  description: string;
}[] = [
  {
    value: "collect",
    label: "I'll collect",
    description: "Your carrier picks up within 7 days.",
  },
  {
    value: "ship_back",
    label: "Ship back to me",
    description: "Buyer returns them at your cost.",
  },
  {
    value: "scrap",
    label: "Scrap at plant",
    description: "Buyer disposes of them. Nothing comes back.",
  },
];

export const OUTCOME_LABELS: Record<ReturnOutcome, string> = {
  credit_posted: "Credit note approved and posted",
  replaced: "Replacement received",
  debit_note: "Debited by the buyer (no response in time)",
  claim_withdrawn: "Claim withdrawn by the buyer",
  cancelled: "Self-report cancelled",
};

export const RETURN_ACTOR_LABELS: Record<ReturnActor, string> = {
  buyer: "ARB procurement",
  supplier: "You",
  finance: "ARB finance",
  quality: "ARB quality",
  system: "System",
};

export const RETURN_ACTION_TITLES: Record<ReturnActionKey, string> = {
  respond: "Respond to the claim",
  dispute: "Dispute the claim",
  "credit-note": "Send a credit note",
  replacement: "Ship the replacement",
  capa: "Root cause & corrective action",
  reopen: "Reopen the case",
};

export const RETURN_ACTION_KEYS = Object.keys(
  RETURN_ACTION_TITLES,
) as readonly ReturnActionKey[];

export const RETURN_LIST_ERROR =
  "We couldn't load return cases. Check your connection and try again.";

export const RETURN_ORDERS_ERROR =
  "We couldn't load your purchase orders. Check your connection and try again.";
