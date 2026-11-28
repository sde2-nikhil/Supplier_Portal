export type CatalogueStatus =
  "approved" | "under_review" | "changes_requested" | "draft";

export type CatalogueListingType = "goods" | "service";

export interface CatalogueItem {
  id: string;
  name: string;
  category?: string;
  sku?: string;
  unitPrice?: number | null;
  currency?: string;
  moq?: number | null;
  status: CatalogueStatus;
  listingType?: CatalogueListingType;
  brand?: string;
  leadTimeDays?: number | null;
  specifications?: string;
  documentName?: string;
  reviewNote?: string;
}

export interface CatalogueListingInput {
  name: string;
  category: string;
  sku: string;
  unitPrice: number;
  moq: number;
  currency: string;
  listingType: CatalogueListingType;
  brand: string;
  leadTimeDays: number | null;
  specifications: string;
  documentName: string;
}
