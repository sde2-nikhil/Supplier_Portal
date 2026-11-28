import { LISTING_CATEGORY_OPTIONS } from "@/components/modal/catalogueModal/constants";
import type { ListingFormValues } from "@/components/modal/catalogueModal/types";
import type { CatalogueItem } from "@/features/catalogue/types";

export const formValuesFor = (item: CatalogueItem): ListingFormValues => ({
  listingType: item.listingType ?? "goods",
  sku: item.sku ?? "",
  name: item.name ?? "",
  category: item.category ?? LISTING_CATEGORY_OPTIONS[0].value,
  brand: item.brand ?? "",
  unitPrice: item.unitPrice == null ? "" : String(item.unitPrice),
  moq: item.moq == null ? "1" : String(item.moq),
  leadTimeDays: item.leadTimeDays == null ? "10" : String(item.leadTimeDays),
  specifications: item.specifications ?? "",
  document: null,
});

export const parsePositiveNumber = (value: string): number | null => {
  const cleanValue = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(cleanValue)) return null;

  const parsed = Number(cleanValue);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export const parsePositiveInteger = (value: string): number | null => {
  const cleanValue = value.trim();
  if (!/^\d+$/.test(cleanValue)) return null;

  const parsed = Number(cleanValue);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

export const downloadTemplate = () => {
  const csv = [
    "Supplier SKU,Item or service name,Category,Brand,Unit price (INR),MOQ,Lead time in days,Specifications",
    "DEMO-CABLE-01,Battery cable set,Assembly materials,VoltEdge,1250,25,10,Standard copper cable set",
  ].join("\r\n");

  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "supplier-catalogue-template.csv";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
