import type { FormValues } from "@/components/modal/businessSettingsModal/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type { BusinessSettingsModalMode } from "@/context/business-settings/types";
import type {
  TeamMemberStatus,
  TeamRole,
} from "@/features/business-settings/types";

export const ROLE_OPTIONS: readonly FilterOption<TeamRole>[] = [
  { value: "Catalogue manager", label: "Catalogue manager" },
  { value: "Sales coordinator", label: "Sales coordinator" },
  { value: "Dispatch coordinator", label: "Dispatch coordinator" },
  { value: "Service coordinator", label: "Service coordinator" },
  { value: "Finance user", label: "Finance user" },
  { value: "Read only member", label: "Read only member" },
];

export const MEMBER_STATUS_OPTIONS: readonly FilterOption<TeamMemberStatus>[] =
  [
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
    { value: "revoked", label: "Revoked" },
  ];

export const CURRENCY_OPTIONS: readonly FilterOption<string>[] = [
  { value: "INR", label: "INR" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
];

export const BRAND_RELATIONSHIP_OPTIONS = [
  { value: "Manufacturer", label: "Manufacturer" },
  { value: "Authorized distributor", label: "Authorized distributor" },
  { value: "Reseller", label: "Reseller" },
] as const satisfies readonly FilterOption<FormValues["relationship"]>[];

export const TITLES: Record<BusinessSettingsModalMode["type"], string> = {
  profile: "Request profile update",
  address: "Request address update",
  bank: "Request bank account change",
  invite: "Invite team member",
  manage: "Manage team access",
  categories: "Update supply categories",
  brand: "Request brand approval",
};
