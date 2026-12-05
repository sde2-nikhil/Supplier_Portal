import type { StatusTab } from "@/components/common/StatusTabs";
import { APP_ROUTES } from "@/constants/routes";
import type { BrandAccessStatus } from "@/features/brands/types";
import type {
  BusinessProfileField,
  CreateBusinessProfileInput,
  CurrencyCode,
  SettingsTab,
} from "@/features/business-settings/types";

export const NOT_PROVIDED = "Not provided";

export const ALL_BRANDS = "__all__";

export const SETTINGS_TABS: readonly StatusTab<SettingsTab>[] = [
  { value: "business-profile", label: "Business Profile" },
  { value: "addresses", label: "Addresses" },
  { value: "bank-accounts", label: "Bank accounts" },
  { value: "team-members", label: "Team members" },
  { value: "categories", label: "Categories & brands" },
];

export const TAB_LABELS: Record<SettingsTab, string> = {
  "business-profile": "business profile",
  addresses: "addresses",
  "bank-accounts": "bank accounts",
  "team-members": "team members",
  categories: "categories and brands",
};

export const BUSINESS_PROFILE_TAB_URL = `${APP_ROUTES.settings}?tab=business-profile`;

export const ACCESS_STATUS_BADGE: Record<
  BrandAccessStatus,
  { tone: "warning" | "success" | "danger"; label: string }
> = {
  pending: { tone: "warning", label: "Under review" },
  approved: { tone: "success", label: "Approved" },
  rejected: { tone: "danger", label: "Rejected" },
};

export const CURRENCIES: readonly {
  value: CurrencyCode;
  label: string;
  name: string;
  symbol: string;
}[] = [
  {
    value: "INR",
    label: "INR · Indian Rupee",
    name: "Indian Rupee",
    symbol: "₹",
  },
  { value: "USD", label: "USD · US Dollar", name: "US Dollar", symbol: "$" },
  { value: "EUR", label: "EUR · Euro", name: "Euro", symbol: "€" },
];

export const INITIAL_VALUES: CreateBusinessProfileInput = {
  name: "",
  country: "",
  registrationIdentifier: "",
  capability: "",
  contactName: "",
  contactEmail: "",
  currency: "INR",
};

export const FIELD_LIMITS = {
  name: 160,
  country: 100,
  registrationIdentifier: 80,
  capability: 240,
  contactName: 100,
  contactEmail: 254,
} as const;

export const REQUIRED_FIELDS: readonly BusinessProfileField[] = [
  "name",
  "country",
  "contactName",
  "contactEmail",
];

export const FIELD_ORDER: readonly BusinessProfileField[] = [
  "name",
  "country",
  "registrationIdentifier",
  "capability",
  "contactName",
  "contactEmail",
  "currency",
];
