import type { StatusTab } from "@/components/common/StatusTabs";
import type { SettingsTab } from "@/features/business-settings/types";

export const NOT_PROVIDED = "Not provided";

export const SETTINGS_TABS: readonly StatusTab<SettingsTab>[] = [
  { value: "profile", label: "Profile" },
  { value: "addresses", label: "Addresses" },
  { value: "bank-accounts", label: "Bank accounts" },
  { value: "team-members", label: "Team members" },
  { value: "categories", label: "Categories & brands" },
];

export const CATEGORIES = [
  "Battery management systems",
  "Lithium cells",
  "Chargers",
] as const;

export const BRANDS = ["VoltEdge"] as const;

export const TAB_LABELS: Record<SettingsTab, string> = {
  profile: "profile",
  addresses: "addresses",
  "bank-accounts": "bank accounts",
  "team-members": "team members",
  categories: "categories and brands",
};
