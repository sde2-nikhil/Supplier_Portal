import type { ListingFormValues } from "@/components/modal/catalogueModal/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  CatalogueListingType,
  CatalogueStatus,
} from "@/features/catalogue/types";

export const LISTING_TYPE_OPTIONS = [
  { value: "goods", label: "Goods" },
  { value: "service", label: "Service" },
] as const satisfies readonly FilterOption<CatalogueListingType>[];

export const LISTING_CATEGORY_OPTIONS = [
  { value: "Battery management systems", label: "Battery management systems" },
  { value: "Lithium cells", label: "Lithium cells" },
  { value: "Chargers", label: "Chargers" },
  { value: "Assembly materials", label: "Assembly materials" },
  { value: "Testing services", label: "Testing services" },
  { value: "Logistics services", label: "Logistics services" },
] as const satisfies readonly FilterOption<string>[];

export const CATALOGUE_STATUS_LABELS: Record<CatalogueStatus, string> = {
  approved: "Approved",
  under_review: "Under review",
  changes_requested: "Changes requested",
  draft: "Draft",
};

export const emptyValues: ListingFormValues = {
  listingType: "goods",
  sku: "",
  name: "",
  category: LISTING_CATEGORY_OPTIONS[0].value,
  brand: "",
  unitPrice: "",
  moq: "1",
  leadTimeDays: "10",
  specifications: "",
  document: null,
};
