import type { BrandRegistrationInput } from "@/features/brands/types";

export const INITIAL_VALUES: BrandRegistrationInput = {
  brandName: "",
  ownerName: "",
  relationship: "Manufacturer",
  country: "",
  website: "",
  trademarkReference: "",
  categories: "",
  description: "",
  documentName: "",
  confirmsAuthorization: false,
};
