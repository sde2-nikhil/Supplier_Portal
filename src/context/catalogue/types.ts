import type { CatalogueItem } from "@/features/catalogue/types";
import type { ReactNode } from "react";

export interface CatalogueModalContextValue {
  openBulkUpload: (onUpdated?: () => void) => void;
  openNewListing: (onUpdated?: () => void) => void;
  openEditListing: (item: CatalogueItem, onUpdated?: () => void) => void;
  closeCatalogueModal: () => void;
}

export interface CatalogueModalProviderProps {
  children: ReactNode;
}

export type ActiveModal =
  | { type: "bulk"; onUpdated?: () => void }
  | { type: "create"; onUpdated?: () => void }
  | { type: "edit"; item: CatalogueItem; onUpdated?: () => void }
  | null;
