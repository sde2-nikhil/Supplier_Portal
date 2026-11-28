import { CatalogueModalContext } from "@/context/catalogue/catalogueModal-context";
import { useContext } from "react";

export const useCatalogueModal = () => {
  const context = useContext(CatalogueModalContext);

  if (!context) {
    throw new Error(
      "useCatalogueModal must be used inside CatalogueModalProvider.",
    );
  }

  return context;
};
