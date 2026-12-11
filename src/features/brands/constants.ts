import type { FilterOption } from "@/components/ui/FilterSelect";
import { STORAGE_KEYS, STORAGE_PREFIX } from "@/constants/storage.keys";
import type {
  BrandAccessStatus,
  BrandRegistrationInput,
  BrandRegistrationStatus,
  BrandRelationship,
  BrandWebsiteFields,
  ReportStatus,
  SupplierBrandState,
} from "@/features/brands/types";
import type { SupportTicketFilter } from "@/features/support/types";

export const INITIAL_VALUES: BrandRegistrationInput = {
  brandName: "",
  ownerName: "",
  relationship: "Manufacturer",
  country: "",
  website: "",
  trademarkReference: "",
  categories: "",
  description: "",
  documentName: "",
  confirmsAuthorization: false,
};

export const ERROR_MESSAGE =
  "We couldn't load brand reports. Check your connection and try again.";

export const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "under_review", label: "Under review" },
  { value: "approved", label: "Approved" },
  { value: "changes_requested", label: "Changes requested" },
  { value: "rejected", label: "Rejected" },
] as const satisfies readonly FilterOption<ReportStatus>[];

export const ERROR_MESSAGE_SUPPORT =
  "We couldn't load brand support tickets. Check your connection and try again.";

export const STATUS_OPTIONS_SUPPORT = [
  { value: "all", label: "All statuses" },
  { value: "awaiting_reply", label: "Needs your reply" },
  { value: "open", label: "With support" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
] as const satisfies readonly FilterOption<SupportTicketFilter>[];

export const INITIAL_FIELDS: BrandWebsiteFields = {
  tagline: "",
  description: "",
  website: "",
  contactEmail: "",
  contactPhone: "",
  socialLinks: {
    linkedin: "",
    instagram: "",
    facebook: "",
    youtube: "",
  },
  seoTitle: "",
  seoDescription: "",
};

export const KEY = `${STORAGE_PREFIX}${STORAGE_KEYS.brandPortal}`;
export const MAX_REGISTRATIONS = 100;

export const RELATIONSHIPS: readonly BrandRelationship[] = [
  "Manufacturer",
  "Authorized distributor",
  "Reseller",
];

export const ACCESS_STATUSES: readonly BrandAccessStatus[] = [
  "pending",
  "approved",
  "rejected",
];

export const REGISTRATION_STATUSES: readonly BrandRegistrationStatus[] = [
  "under_review",
  "approved",
  "changes_requested",
  "rejected",
];

export const BLOCKING_STATUSES: readonly BrandRegistrationStatus[] = [
  "under_review",
  "approved",
];

export const EMPTY_BRAND_STATE: SupplierBrandState = {
  accessRequest: null,
  demoApproved: false,
  registrations: [],
};

export const BRAND_RELATIONSHIP_OPTIONS: readonly FilterOption<BrandRelationship>[] =
  RELATIONSHIPS.map((relationship) => ({
    value: relationship,
    label: relationship,
  }));
