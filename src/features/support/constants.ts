import type { RecordChoiceOption } from "@/components/record/RecordChoiceCards";
import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  SupportActionKey,
  SupportActor,
  SupportRating,
  SupportTicketCategory,
  SupportTicketFilter,
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/features/support/types";
import type { UploadRules } from "@/types/upload.types";
import { DURATION } from "@/utils/deadline.utils";
import { DOCUMENT_UPLOAD_RULES } from "@/utils/upload.utils";

export const SUPPORT_LIST_ERROR =
  "We couldn't load support tickets. Check your connection and try again.";

export const SUPPORT_LIMITS = {
  minSubject: 5,
  maxSubject: 120,
  maxRelated: 60,
  minMessage: 10,
  maxMessage: 2000,
  minReason: 10,
  maxReason: 500,
  maxComment: 500,
  reopenDays: 14,
  autoCloseDays: 7,
  maxReopens: 2,
} as const;

export const SUPPORT_RESPONSE_TARGET_MS: Record<SupportTicketPriority, number> =
  {
    urgent: 4 * DURATION.HOUR,
    high: DURATION.DAY,
    normal: 2 * DURATION.DAY,
  };

export const SUPPORT_CATEGORY_OPTIONS = [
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

export const SUPPORT_PRIORITY_OPTIONS: readonly RecordChoiceOption<SupportTicketPriority>[] =
  [
    {
      value: "normal",
      label: "Normal",
      description: "General question · reply within 2 days",
    },
    {
      value: "high",
      label: "High",
      description: "Blocking a payment or delivery · reply within 1 day",
    },
    {
      value: "urgent",
      label: "Urgent",
      description: "Work has stopped · reply within 4 hours",
    },
  ];

export const SUPPORT_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "awaiting_reply", label: "Needs your reply" },
  { value: "open", label: "With support" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
] as const satisfies readonly FilterOption<SupportTicketFilter>[];

export const SUPPORT_STATUS_META: Record<
  SupportTicketStatus,
  RecordStatusMeta
> = {
  open: {
    label: "With support",
    tone: "info",
    headline: "ARB support is working on it",
    description:
      "You'll get a reply here. Add more details at any time — they go to the same team.",
  },
  awaiting_reply: {
    label: "Needs your reply",
    tone: "danger",
    headline: "ARB support needs a reply from you",
    description:
      "Answer the question in the conversation so the team can carry on.",
  },
  resolved: {
    label: "Resolved",
    tone: "success",
    headline: "ARB support marked this resolved",
    description:
      "Confirm it's fixed, or reopen it if the problem is still there.",
  },
  closed: {
    label: "Closed",
    tone: "neutral",
    headline: "This ticket is closed",
    description:
      "The conversation is read-only. Raise a follow-up ticket if you need more help.",
  },
};

export const SUPPORT_RATING_OPTIONS: readonly RecordChoiceOption<SupportRating>[] =
  [
    { value: "helpful", label: "Helpful", description: "Solved quickly" },
    { value: "okay", label: "Okay", description: "Solved, but slowly" },
    {
      value: "not_helpful",
      label: "Not helpful",
      description: "Tell us what went wrong",
    },
  ];

export const SUPPORT_TEAMS: Record<SupportTicketCategory, string> = {
  onboarding: "ARB Vendor onboarding",
  catalogue: "ARB Catalogue",
  quotation: "ARB Procurement",
  order: "ARB Procurement",
  shipment: "ARB Logistics",
  invoice: "ARB Finance",
  payment: "ARB Finance",
  account_statement: "ARB Finance",
  return: "ARB Quality & finance",
  portal_issue: "Portal support",
};

export const SUPPORT_ACTOR_LABELS: Record<SupportActor, string> = {
  supplier: "You",
  support: "ARB support",
  system: "Portal",
};

export const SUPPORT_ACTION_KEYS = [
  "reopen",
  "escalate",
] as const satisfies readonly SupportActionKey[];

export const SUPPORT_ACTION_TITLES: Record<SupportActionKey, string> = {
  reopen: "Reopen ticket",
  escalate: "Escalate ticket",
};

export const SUPPORT_DOCUMENT_RULES: UploadRules = {
  ...DOCUMENT_UPLOAD_RULES,
  maxFiles: 5,
};
