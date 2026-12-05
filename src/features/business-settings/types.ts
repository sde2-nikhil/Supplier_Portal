import type { SupplierAccount } from "@/features/auth/types";
import type { ComponentType, SVGProps } from "react";

export type SettingsTab =
  | "business-profile"
  | "addresses"
  | "bank-accounts"
  | "team-members"
  | "categories";

export type CurrencyCode = "INR" | "USD" | "EUR";

export interface BusinessProfile extends SupplierAccount {
  registrationIdentifier: string;
  capability: string;
  contactName: string;
  contactEmail: string;
  currency: CurrencyCode;
  createdAt: string;
}

export interface CreateBusinessProfileInput {
  name: string;
  country: string;
  registrationIdentifier: string;
  capability: string;
  contactName: string;
  contactEmail: string;
  currency: CurrencyCode;
}

export type BusinessProfileField = keyof CreateBusinessProfileInput;

export type BusinessProfileErrors = Partial<
  Record<BusinessProfileField, string>
>;

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface ProfileField {
  label: string;
  value?: string;
  icon?: IconComponent;
  href?: string;
  wide?: boolean;
}

export interface ProfileFieldGroup {
  id: string;
  title: string;
  description: string;
  fields: ProfileField[];
}

export interface ProfileCompleteness {
  done: number;
  total: number;
  missing: string[];
}

export interface NewBusinessLocationState {
  from: "business-settings";
}

export interface BusinessCreatedLocationState {
  createdBusiness: string;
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
