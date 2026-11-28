import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  CatalogueItem,
  CatalogueStatus,
} from "@/features/catalogue/types";

export const CATALOGUE_MOCK: CatalogueItem[] = [
  {
    id: "listing-1",
    name: "Smart BMS 16S 100A",
    category: "Battery management systems",
    sku: "VE-BMS-16S100",
    unitPrice: 29,
    currency: "USD",
    moq: 50,
    status: "approved",
  },
  {
    id: "listing-2",
    name: "LiFePO4 cell 3.2V 100Ah",
    category: "Lithium cells",
    sku: "VE-LFP-100",
    unitPrice: 38,
    currency: "USD",
    moq: 100,
    status: "under_review",
  },
  {
    id: "listing-3",
    name: "Battery charger 48V 10A",
    category: "Chargers",
    sku: "VE-CHG-4810",
    unitPrice: 22,
    currency: "USD",
    moq: 25,
    status: "changes_requested",
    reviewNote:
      "Please provide a complete datasheet and confirm the output specification.",
  },
  {
    id: "listing-4",
    name: "Nickel strip 0.15 × 8mm",
    category: "Assembly materials",
    sku: "VE-NI-015",
    unitPrice: 8,
    currency: "USD",
    moq: 10,
    status: "draft",
  },
];

export const catalogueFilters = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "under_review", label: "Under review" },
  { value: "changes_requested", label: "Changes requested" },
  { value: "draft", label: "Draft" },
] as const satisfies readonly FilterOption<CatalogueStatus | "all">[];
