import type { StatusTab } from "@/components/common/StatusTabs";
import type { BrandRequestStatus } from "@/features/brands/types";
import type {
  BrandCategoryGroup,
  SettingsTab,
} from "@/features/business-settings/types";

export const NOT_PROVIDED = "Not provided";

export const ALL_BRANDS = "__all__";

export const SETTINGS_TABS: readonly StatusTab<SettingsTab>[] = [
  { value: "profile", label: "Profile" },
  { value: "addresses", label: "Addresses" },
  { value: "bank-accounts", label: "Bank accounts" },
  { value: "team-members", label: "Team members" },
  { value: "categories", label: "Categories & brands" },
];

export const DEMO_BRANDS: readonly BrandCategoryGroup[] = [
  {
    name: "VoltEdge",
    categories: ["Battery management systems", "Lithium cells", "Chargers"],
  },
  {
    name: "NovaCell",
    categories: ["Lithium cells", "Battery packs"],
  },
  {
    name: "AmpTrail",
    categories: ["Chargers", "Power inverters", "Cables & connectors"],
  },
];

export const BRANDS: readonly string[] = DEMO_BRANDS.map((brand) => brand.name);

export const TAB_LABELS: Record<SettingsTab, string> = {
  profile: "profile",
  addresses: "addresses",
  "bank-accounts": "bank accounts",
  "team-members": "team members",
  categories: "categories and brands",
};

export const STATUS_BADGE: Record<
  BrandRequestStatus,
  { tone: "warning" | "success" | "danger"; label: string }
> = {
  pending: { tone: "warning", label: "Under review" },
  approved: { tone: "success", label: "Approved" },
  rejected: { tone: "danger", label: "Rejected" },
};
