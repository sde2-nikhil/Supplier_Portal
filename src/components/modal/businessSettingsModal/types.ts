import type { BusinessSettingsModalMode } from "@/context/business-settings/types";
import type {
  TeamMemberStatus,
  TeamRole,
} from "@/features/business-settings/types";

export interface BusinessSettingsModalProps {
  mode: BusinessSettingsModalMode;
  onClose: () => void;
}

export type FormValues = {
  legalName: string;
  reason: string;
  addressLabel: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  beneficiaryName: string;
  bankName: string;
  accountReference: string;
  routingReference: string;
  currency: string;
  acknowledged: boolean;
  memberName: string;
  email: string;
  role: TeamRole;
  memberStatus: TeamMemberStatus;
  categories: string;
  brandName: string;
  brandCategories: string;
  relationship: "Manufacturer" | "Authorized distributor" | "Reseller";
};
