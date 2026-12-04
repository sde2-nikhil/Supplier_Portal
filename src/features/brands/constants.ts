import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  BrandRegistrationInput,
  BrandWebsiteFields,
  ReportStatus,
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
  { value: "awaiting_reply", label: "Awaiting your reply" },
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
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
