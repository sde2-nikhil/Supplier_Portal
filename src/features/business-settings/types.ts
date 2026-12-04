export type SettingsTab =
  "profile" | "addresses" | "bank-accounts" | "team-members" | "categories";

export interface ProfileField {
  label: string;
  value: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  isCurrentUser: boolean;
  status?: TeamMemberStatus;
}

export interface BusinessAddress {
  label: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export type TeamRole =
  | "Catalogue manager"
  | "Sales coordinator"
  | "Dispatch coordinator"
  | "Service coordinator"
  | "Finance user"
  | "Read only member";

export type TeamMemberStatus = "active" | "suspended" | "revoked";

export interface BrandCategoryGroup {
  name: string;
  categories: readonly string[];
}
