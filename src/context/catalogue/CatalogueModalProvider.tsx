import CatalogueModal from "@/components/modal/catalogueModal/CatalogueModal";
import { CatalogueModalContext } from "@/context/catalogue/catalogueModal-context";
import type {
  ActiveModal,
  CatalogueModalProviderProps,
} from "@/context/catalogue/types";
import type { CatalogueItem } from "@/features/catalogue/types";
import { useCallback, useState, type FC } from "react";

const CatalogueModalProvider: FC<CatalogueModalProviderProps> = ({
  children,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const openBulkUpload = useCallback((onUpdated?: () => void) => {
    setActiveModal({ type: "bulk", onUpdated });
  }, []);

  const openNewListing = useCallback((onUpdated?: () => void) => {
    setActiveModal({ type: "create", onUpdated });
  }, []);

  const openEditListing = useCallback(
    (item: CatalogueItem, onUpdated?: () => void) => {
      setActiveModal({ type: "edit", item, onUpdated });
    },
    [],
  );

  const closeCatalogueModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  return (
    <CatalogueModalContext.Provider
      value={{
        openBulkUpload,
        openNewListing,
        openEditListing,
        closeCatalogueModal,
      }}
    >
      {children}

      {activeModal && (
        <CatalogueModal
          key={`${activeModal.type}-${activeModal.type === "edit" ? activeModal.item.id : ""}`}
          mode={activeModal}
          onClose={closeCatalogueModal}
          onUpdated={activeModal.onUpdated}
        />
      )}
    </CatalogueModalContext.Provider>
  );
};

export default CatalogueModalProvider;
