import type { RecordActivityEntry } from "@/components/record/types";
import type { SupplierAccount } from "@/features/auth/types";
import type { CurrencyCode } from "@/types/currency.utils.types";
import type { UploadedFile } from "@/types/upload.types";
import type { ComponentType, SVGProps } from "react";

export type SettingsTab =
  | "business-profile"
  | "addresses"
  | "bank-accounts"
  | "team-members"
  | "requests"
  | "categories";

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

export interface BusinessCreatedLocationState {
  createdBusiness: string;
}

export interface BrandCategoryGroup {
  name: string;
  categories: readonly string[];
}

export type AddressUsage = "registered" | "dispatch" | "billing" | "returns";

export interface BusinessAddress {
  id: string;
  label: string;
  usage: AddressUsage;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  updatedAt: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  beneficiaryName: string;
  accountLast4: string;
  routingReference: string;
  currency: CurrencyCode;
  verifiedAt: string;
  status: "active" | "previous";
  isPrimary: boolean;
}

export type TeamRole =
  | "Catalogue manager"
  | "Sales coordinator"
  | "Dispatch coordinator"
  | "Service coordinator"
  | "Finance user"
  | "Read only member";

export type TeamMemberStatus = "active" | "suspended" | "revoked";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  isCurrentUser: boolean;
  status: TeamMemberStatus;
  joinedAt: string;
  statusNote: string | null;
  activity: RecordActivityEntry[];
  revision: number;
}

export interface ProfileDetails {
  registrationIdentifier: string;
  capability: string;
  contactName: string;
  contactEmail: string;
  currency: CurrencyCode;
}

export interface BusinessWorkspace {
  addresses: BusinessAddress[];
  bankAccounts: BankAccount[];
  members: TeamMember[];
  requests: BusinessRequest[];
  profileDetails: Partial<ProfileDetails>;
}

export type BusinessRequestKind = "profile" | "address" | "bank" | "invite";

export type BusinessRequestStatus =
  | "under_review"
  | "info_requested"
  | "approved"
  | "rejected"
  | "withdrawn"
  | "expired";

export type BusinessRequestFilter = "all" | "needs_action" | "open" | "closed";

export type BusinessRequestActor = "supplier" | "arb" | "member" | "system";

export type BusinessRequestActionKey = "respond" | "resubmit";

export type BusinessRequestDemoAction =
  | "request_info"
  | "verify_bank"
  | "fail_bank"
  | "approve"
  | "reject"
  | "accept_invite"
  | "decline_invite"
  | "expire_invite";

export type BusinessRequestBusyKey =
  BusinessRequestDemoAction | "withdraw" | "resend" | null;

export interface BusinessRequestMessage {
  id: string;
  at: string;
  from: "supplier" | "arb";
  text: string;
  documents: UploadedFile[];
}

export interface ProfileChangeData {
  current: ProfileDetails & { legalName: string };
  proposed: ProfileDetails & { legalName: string };
  reason: string;
  documents: UploadedFile[];
}

export interface AddressChangeData {
  action: "add" | "edit";
  addressId: string | null;
  previous: BusinessAddress | null;
  proposed: Omit<BusinessAddress, "id" | "updatedAt">;
  reason: string;
}

export interface BankChangeData {
  action: "add" | "replace";
  accountId: string | null;
  previous: BankAccount | null;
  beneficiaryName: string;
  bankName: string;
  accountLast4: string;
  routingReference: string;
  currency: CurrencyCode;
  makePrimary: boolean;
  reason: string;
  documents: UploadedFile[];
}

export interface InviteData {
  name: string;
  email: string;
  role: TeamRole;
  message: string;
  memberId: string | null;
}

interface BusinessRequestBase {
  id: string;
  title: string;
  status: BusinessRequestStatus;
  createdAt: string;
  lastUpdated: string;
  reviewDueAt: string | null;
  expiresAt: string | null;
  verifiedAt: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  resubmittedFrom: string | null;
  resubmittedAs: string | null;
  sendCount: number;
  messages: BusinessRequestMessage[];
  activity: RecordActivityEntry[];
  revision: number;
}

export type BusinessRequest = BusinessRequestBase &
  (
    | { kind: "profile"; data: ProfileChangeData }
    | { kind: "address"; data: AddressChangeData }
    | { kind: "bank"; data: BankChangeData }
    | { kind: "invite"; data: InviteData }
  );

export interface ProfileRequestValues extends ProfileDetails {
  legalName: string;
  reason: string;
  documents: UploadedFile[];
}

export interface AddressRequestValues {
  label: string;
  usage: AddressUsage;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  reason: string;
}

export interface BankRequestValues {
  beneficiaryName: string;
  bankName: string;
  accountReference: string;
  confirmAccountReference: string;
  routingReference: string;
  currency: CurrencyCode;
  reason: string;
  documents: UploadedFile[];
  acknowledged: boolean;
  makePrimary: boolean;
}

export interface InviteRequestValues {
  name: string;
  email: string;
  role: TeamRole;
  message: string;
}

export interface RespondRequestValues {
  message: string;
  documents: UploadedFile[];
}

export interface MemberAccessValues {
  role: TeamRole;
  status: TeamMemberStatus;
  note: string;
}

export type CreateBusinessRequestInput =
  | { kind: "profile"; values: ProfileRequestValues }
  | { kind: "address"; addressId: string | null; values: AddressRequestValues }
  | { kind: "bank"; accountId: string | null; values: BankRequestValues }
  | { kind: "invite"; values: InviteRequestValues };

export interface BusinessRequestPermissions {
  canWithdraw: boolean;
  canRespond: boolean;
  canResubmit: boolean;
  canResend: boolean;
  isOpen: boolean;
  needsAction: boolean;
  reviewOverdue: boolean;
}

export type BusinessAvailability =
  | { allowed: true }
  | { allowed: false; reason: string; openRequestId?: string };

export interface BusinessRequestFormProps<V> {
  initialValues: V;
  submitLabel: string;
  onSubmit: (values: V) => Promise<BusinessRequest>;
  onDone: (request: BusinessRequest) => void;
  onCancel: () => void;
  onReload?: () => void;
}

export interface BusinessRequestActionFormProps {
  record: BusinessRequest;
  onDone: (notice: string, requestId?: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export interface SettingsContext {
  companyName: string;
  country: string;
  contactName: string;
  roleLabel: string;
  isVerified: boolean;
  details: ProfileDetails;
}
