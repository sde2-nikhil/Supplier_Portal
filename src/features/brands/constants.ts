import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  BrandRegistrationInput,
  ReportStatus,
} from "@/features/brands/types";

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
