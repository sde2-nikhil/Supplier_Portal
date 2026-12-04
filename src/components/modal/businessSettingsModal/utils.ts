import type { FormValues } from "@/components/modal/businessSettingsModal/types";
import type { BusinessSettingsModalMode } from "@/context/business-settings/types";
import type { TeamRole } from "@/features/business-settings/types";

export const getInitialValues = (
  mode: BusinessSettingsModalMode,
): FormValues => {
  const address = mode.type === "address" ? mode.address : undefined;

  const categories =
    mode.type === "categories" ? mode.categories.join(", ") : "";

  const member = mode.type === "manage" ? mode.member : undefined;

  return {
    legalName: mode.type === "profile" ? mode.companyName : "",
    reason: "",
    addressLabel: address?.label ?? "Dispatch address",
    address: address?.address ?? "",
    city: address?.city ?? "",
    postalCode: address?.postalCode ?? "",
    country: address?.country ?? (mode.type === "address" ? mode.country : ""),
    beneficiaryName: mode.type === "bank" ? mode.companyName : "",
    bankName: "Sample Bank",
    accountReference: "DEMO-0000",
    routingReference: "",
    currency: "INR",
    acknowledged: false,
    memberName: "",
    email: "",
    role: (member?.role as TeamRole | undefined) ?? "Catalogue manager",
    memberStatus: member?.status ?? "active",
    categories,
    brandName: "",
    brandCategories: "",
    relationship: "Manufacturer",
  };
};
