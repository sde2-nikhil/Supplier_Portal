import type {
  BusinessAddress,
  TeamMember,
} from "@/features/business-settings/types";

export type BusinessSettingsModalMode =
  | { type: "profile"; companyName: string }
  | {
      type: "address";
      action: "add" | "edit";
      country: string;
      address?: BusinessAddress;
    }
  | { type: "bank"; companyName: string }
  | { type: "invite" }
  | { type: "manage"; member: TeamMember }
  | { type: "categories"; categories: readonly string[] }
  | { type: "brand"; supplierKey: string };

export interface BusinessSettingsModalContextValue {
  openBusinessSettingsModal: (mode: BusinessSettingsModalMode) => void;
  closeBusinessSettingsModal: () => void;
}
