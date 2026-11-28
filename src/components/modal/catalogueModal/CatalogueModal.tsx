import BulkUploadModal from "@/components/modal/catalogueModal/BulkUploadModal";
import ListingFormModal from "@/components/modal/catalogueModal/ListingFormModal";
import type { CatalogueModalProps } from "@/components/modal/catalogueModal/types";
import { type FC } from "react";

const CatalogueModal: FC<CatalogueModalProps> = ({
  mode,
  onClose,
  onUpdated,
}) => {
  if (mode.type === "bulk") {
    return <BulkUploadModal onClose={onClose} onImported={onUpdated} />;
  }

  return (
    <ListingFormModal
      item={mode.type === "edit" ? mode.item : undefined}
      onClose={onClose}
      onSaved={onUpdated}
    />
  );
};

export default CatalogueModal;
