import type {
  CatalogueItem,
  CatalogueListingType,
} from "@/features/catalogue/types";

export type ModalMode =
  { type: "bulk" } | { type: "create" } | { type: "edit"; item: CatalogueItem };

export interface CatalogueModalProps {
  mode: ModalMode;
  onClose: () => void;
  onUpdated?: () => void;
}

export interface ListingFormValues {
  listingType: CatalogueListingType;
  sku: string;
  name: string;
  category: string;
  brand: string;
  unitPrice: string;
  moq: string;
  leadTimeDays: string;
  specifications: string;
  document: File | null;
}
