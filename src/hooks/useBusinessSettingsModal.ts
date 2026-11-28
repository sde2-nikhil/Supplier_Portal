import { BusinessSettingsModalContext } from "@/context/business-settings/businessSettingsModal-context";
import { useContext } from "react";

export const useBusinessSettingsModal = () => {
  const context = useContext(BusinessSettingsModalContext);

  if (!context) {
    throw new Error(
      "useBusinessSettingsModal must be used inside BusinessSettingsModalProvider.",
    );
  }

  return context;
};
