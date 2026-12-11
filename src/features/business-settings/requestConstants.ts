import {
  BankIcon,
  BuildingIcon,
  MapPinIcon,
  UserIcon,
} from "@/assets/icons/icons";
import type { RecordChoiceOption } from "@/components/record/RecordChoiceCards";
import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  AddressUsage,
  BusinessRequestActionKey,
  BusinessRequestActor,
  BusinessRequestFilter,
  BusinessRequestKind,
  BusinessRequestStatus,
  TeamMemberStatus,
  TeamRole,
} from "@/features/business-settings/types";
import type { CurrencyCode } from "@/types/currency.utils.types";
import type { UploadRules } from "@/types/upload.types";
import { DURATION } from "@/utils/deadline.utils";
import { DOCUMENT_UPLOAD_RULES } from "@/utils/upload.utils";

export const BUSINESS_LIST_ERROR =
  "We couldn't load your business settings. Check your connection and try again.";

export const BUSINESS_LIMITS = {
  minReason: 10,
  maxReason: 1000,
  maxMessage: 1000,
  maxLabel: 60,
  maxAddress: 300,
  maxCity: 100,
  maxPostalCode: 12,
  maxBankName: 120,
  maxBeneficiary: 160,
  maxRouting: 20,
  maxName: 100,
  maxEmail: 254,
  maxInviteMessage: 300,
  maxNote: 300,
  maxAddresses: 10,
  maxBankAccounts: 5,
  maxMembers: 25,
  maxResends: 3,
  inviteDays: 7,
} as const;

export const REVIEW_TARGET_MS: Record<BusinessRequestKind, number> = {
  profile: 3 * DURATION.DAY,
  address: 2 * DURATION.DAY,
  bank: 5 * DURATION.DAY,
  invite: BUSINESS_LIMITS.inviteDays * DURATION.DAY,
};

export const REQUEST_KIND_LABELS: Record<BusinessRequestKind, string> = {
  profile: "Profile update",
  address: "Address change",
  bank: "Bank account change",
  invite: "Team invitation",
};

export const REQUEST_KIND_OPTIONS: readonly RecordChoiceOption<BusinessRequestKind>[] =
  [
    {
      value: "profile",
      label: "Update business details",
      description: "Registration ID, contact, currency or legal name",
      icon: BuildingIcon,
    },
    {
      value: "address",
      label: "Add or change an address",
      description: "Registered, dispatch, billing or returns address",
      icon: MapPinIcon,
    },
    {
      value: "bank",
      label: "Add or replace a bank account",
      description: "Verified by ARB finance before payments move",
      icon: BankIcon,
    },
    {
      value: "invite",
      label: "Invite a team member",
      description: "Give a colleague access to this business",
      icon: UserIcon,
    },
  ];

/** Settings tab each request kind belongs to. */
export const REQUEST_KIND_TAB = {
  profile: "business-profile",
  address: "addresses",
  bank: "bank-accounts",
  invite: "team-members",
} as const satisfies Record<BusinessRequestKind, string>;

export const REQUEST_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "needs_action", label: "Needs your reply" },
  { value: "open", label: "In progress" },
  { value: "closed", label: "Closed" },
] as const satisfies readonly FilterOption<BusinessRequestFilter>[];

export const OPEN_STATUSES: readonly BusinessRequestStatus[] = [
  "under_review",
  "info_requested",
];

export const REQUEST_STATUS_META: Record<
  BusinessRequestStatus,
  RecordStatusMeta
> = {
  under_review: {
    label: "Under review",
    tone: "info",
    headline: "ARB is reviewing your request",
    description:
      "Nothing changes on your profile until ARB approves it. You can withdraw while it's in review.",
  },
  info_requested: {
    label: "Needs your reply",
    tone: "danger",
    headline: "ARB needs more information",
    description:
      "Answer the question below so the review can carry on. The request is paused until you reply.",
  },
  approved: {
    label: "Approved",
    tone: "success",
    headline: "Approved and applied",
    description: "The change is now live on your business profile.",
  },
  rejected: {
    label: "Rejected",
    tone: "danger",
    headline: "ARB rejected this request",
    description:
      "Nothing was changed. Fix what ARB pointed out and resubmit — your details are kept.",
  },
  withdrawn: {
    label: "Withdrawn",
    tone: "neutral",
    headline: "You withdrew this request",
    description: "Nothing was changed. Start a new request at any time.",
  },
  expired: {
    label: "Expired",
    tone: "neutral",
    headline: "This request expired",
    description: "It was not completed in time. You can send it again.",
  },
};

export const INVITE_STATUS_META: Record<
  BusinessRequestStatus,
  RecordStatusMeta
> = {
  under_review: {
    label: "Invitation sent",
    tone: "info",
    headline: "Waiting for your colleague to accept",
    description:
      "They get access as soon as they accept. You can cancel the invitation until then.",
  },
  info_requested: REQUEST_STATUS_META.info_requested,
  approved: {
    label: "Accepted",
    tone: "success",
    headline: "Invitation accepted",
    description: "Your colleague is now an active member of this business.",
  },
  rejected: {
    label: "Declined",
    tone: "danger",
    headline: "Your colleague declined the invitation",
    description: "Check the email and role with them, then send it again.",
  },
  withdrawn: {
    label: "Cancelled",
    tone: "neutral",
    headline: "You cancelled this invitation",
    description: "The invite link no longer works.",
  },
  expired: {
    label: "Expired",
    tone: "neutral",
    headline: "The invitation expired",
    description: `Invitations are valid for ${BUSINESS_LIMITS.inviteDays} days. Resend it to give them a fresh link.`,
  },
};

export const PROGRESS_STEPS: Record<BusinessRequestKind, readonly string[]> = {
  profile: ["Submitted", "ARB review", "Decision", "Live"],
  address: ["Submitted", "ARB review", "Decision", "Live"],
  bank: ["Submitted", "Verification", "Finance approval", "Active"],
  invite: ["Sent", "Accepted", "Active"],
};

export const REQUEST_ACTOR_LABELS: Record<BusinessRequestActor, string> = {
  supplier: "You",
  arb: "ARB vendor team",
  member: "Invited member",
  system: "Portal",
};

export const REQUEST_ACTION_KEYS = [
  "respond",
  "resubmit",
] as const satisfies readonly BusinessRequestActionKey[];

export const REQUEST_ACTION_TITLES: Record<BusinessRequestActionKey, string> = {
  respond: "Reply to ARB",
  resubmit: "Resubmit request",
};

export const ADDRESS_USAGE_OPTIONS: readonly RecordChoiceOption<AddressUsage>[] =
  [
    {
      value: "registered",
      label: "Registered office",
      description: "Legal address on contracts",
    },
    {
      value: "dispatch",
      label: "Dispatch",
      description: "Where goods ship from",
    },
    {
      value: "billing",
      label: "Billing",
      description: "Printed on your invoices",
    },
    {
      value: "returns",
      label: "Returns",
      description: "Where ARB sends returns",
    },
  ];

export const ADDRESS_USAGE_LABELS: Record<AddressUsage, string> = {
  registered: "Registered office",
  dispatch: "Dispatch",
  billing: "Billing",
  returns: "Returns",
};

export const ROLE_OPTIONS: readonly FilterOption<TeamRole>[] = [
  { value: "Catalogue manager", label: "Catalogue manager" },
  { value: "Sales coordinator", label: "Sales coordinator" },
  { value: "Dispatch coordinator", label: "Dispatch coordinator" },
  { value: "Service coordinator", label: "Service coordinator" },
  { value: "Finance user", label: "Finance user" },
  { value: "Read only member", label: "Read only member" },
];

export const ROLE_DESCRIPTIONS: Record<TeamRole, string> = {
  "Catalogue manager": "Manages listings, prices and stock",
  "Sales coordinator": "Answers RFQs and accepts purchase orders",
  "Dispatch coordinator": "Creates shipments and updates tracking",
  "Service coordinator": "Updates service milestones",
  "Finance user": "Invoices, payments and account statement",
  "Read only member": "Can view everything, change nothing",
};

export const MEMBER_STATUS_OPTIONS: readonly RecordChoiceOption<TeamMemberStatus>[] =
  [
    {
      value: "active",
      label: "Active",
      description: "Can sign in and work",
    },
    {
      value: "suspended",
      label: "Suspended",
      description: "Temporarily blocked, can be restored",
    },
    {
      value: "revoked",
      label: "Revoked",
      description: "Access removed for good",
    },
  ];

export const MEMBER_STATUS_BADGE: Record<
  TeamMemberStatus,
  { tone: "success" | "warning" | "danger"; label: string }
> = {
  active: { tone: "success", label: "Active" },
  suspended: { tone: "warning", label: "Suspended" },
  revoked: { tone: "danger", label: "Revoked" },
};

export const CURRENCY_OPTIONS: readonly FilterOption<CurrencyCode>[] = [
  { value: "INR", label: "INR · Indian rupee" },
  { value: "USD", label: "USD · US dollar" },
  { value: "EUR", label: "EUR · Euro" },
];

export const SAMPLE_ACCOUNT_PATTERN = /^DEMO-\d{4}$/;

export const BUSINESS_DOCUMENT_RULES: UploadRules = {
  ...DOCUMENT_UPLOAD_RULES,
  maxFiles: 3,
};
