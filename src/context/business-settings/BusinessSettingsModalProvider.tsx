import BusinessSettingsModal from "@/components/modal/businessSettingsModal/BusinessSettingsModal";
import { BusinessSettingsModalContext } from "@/context/business-settings/businessSettingsModal-context";
import type { BusinessSettingsModalMode } from "@/context/business-settings/types";
import { useCallback, useState, type FC, type ReactNode } from "react";

interface BusinessSettingsModalProviderProps {
  children: ReactNode;
}

const BusinessSettingsModalProvider: FC<BusinessSettingsModalProviderProps> = ({
  children,
}) => {
  const [activeMode, setActiveMode] =
    useState<BusinessSettingsModalMode | null>(null);

  const openBusinessSettingsModal = useCallback(
    (mode: BusinessSettingsModalMode) => setActiveMode(mode),
    [],
  );

  const closeBusinessSettingsModal = useCallback(() => setActiveMode(null), []);

  return (
    <BusinessSettingsModalContext.Provider
      value={{ openBusinessSettingsModal, closeBusinessSettingsModal }}
    >
      {children}

      {activeMode && (
        <BusinessSettingsModal
          key={JSON.stringify(activeMode)}
          mode={activeMode}
          onClose={closeBusinessSettingsModal}
        />
      )}
    </BusinessSettingsModalContext.Provider>
  );
};

export default BusinessSettingsModalProvider;
