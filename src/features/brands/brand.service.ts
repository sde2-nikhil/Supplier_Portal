import type {
  BrandRegistration,
  BrandRegistrationInput,
  BrandRelationship,
} from "@/features/brands/types";
import { BRANDS } from "@/features/business-settings/constants";
import { catalogueService } from "@/features/catalogue/catalogue.service";

const registrations: BrandRegistration[] = [];
const RELATIONSHIPS: readonly BrandRelationship[] = [
  "Manufacturer",
  "Authorized distributor",
  "Reseller",
];

const delay = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 300));

function validate(input: BrandRegistrationInput): string[] {
  const errors: string[] = [];
  const brandName = input.brandName.trim();
  const ownerName = input.ownerName.trim();
  const country = input.country.trim();
  const categories = input.categories
    .split(",")
    .map((category) => category.trim())
    .filter(Boolean);

  if (!brandName) errors.push("Brand name is required.");
  else if (brandName.length > 100)
    errors.push("Brand name must be 100 characters or fewer.");

  if (!ownerName) errors.push("Brand owner or legal entity is required.");
  else if (ownerName.length > 160)
    errors.push("Brand owner must be 160 characters or fewer.");

  if (!RELATIONSHIPS.includes(input.relationship))
    errors.push("Choose a valid brand relationship.");

  if (!country) errors.push("Country is required.");
  else if (country.length > 100)
    errors.push("Country must be 100 characters or fewer.");

  if (input.website.trim()) {
    try {
      const url = new URL(input.website.trim());
      if (url.protocol !== "https:" && url.protocol !== "http:")
        errors.push("Website must start with http:// or https://.");
    } catch {
      errors.push("Enter a valid brand website URL.");
    }
  }

  if (input.trademarkReference.trim().length > 80)
    errors.push(
      "Trademark or authorization reference must be 80 characters or fewer.",
    );

  if (categories.length === 0)
    errors.push("Enter at least one product category.");
  else if (categories.length > 20)
    errors.push("Enter no more than 20 product categories.");
  else if (categories.some((category) => category.length > 80))
    errors.push("Each category must be 80 characters or fewer.");
  else if (
    new Set(categories.map((category) => category.toLocaleLowerCase())).size !==
    categories.length
  )
    errors.push("Remove duplicate product categories.");

  if (input.description.trim().length > 1000)
    errors.push("Additional details must be 1,000 characters or fewer.");

  if (!input.documentName.trim())
    errors.push("Attach proof of brand authorization.");
  else if (input.documentName.length > 255)
    errors.push("The document filename is too long.");

  if (!input.confirmsAuthorization)
    errors.push("Confirm that you are authorized to register this brand.");

  return errors;
}

function ensureUniqueBrandName(name: string): void {
  const normalizedName = name.trim().toLocaleLowerCase();
  const alreadyRegistered = BRANDS.some(
    (brand) => brand.trim().toLocaleLowerCase() === normalizedName,
  );
  const alreadySubmitted = registrations.some(
    (registration) =>
      registration.brandName.trim().toLocaleLowerCase() === normalizedName,
  );

  if (alreadyRegistered || alreadySubmitted) {
    throw new Error("This brand is already registered or awaiting review.");
  }
}

export const brandService = {
  getRegistrations(): BrandRegistration[] {
    return registrations.map((registration) => ({
      ...registration,
      categories: [...registration.categories],
    }));
  },

  async createRegistration(
    input: BrandRegistrationInput,
  ): Promise<BrandRegistration> {
    const errors = validate(input);
    if (errors.length > 0) throw new Error(errors[0]);

    ensureUniqueBrandName(input.brandName);
    await delay();
    ensureUniqueBrandName(input.brandName);

    const registration: BrandRegistration = {
      id: `BR-${String(registrations.length + 1).padStart(4, "0")}`,
      brandName: input.brandName.trim(),
      ownerName: input.ownerName.trim(),
      relationship: input.relationship,
      country: input.country.trim(),
      website: input.website.trim(),
      trademarkReference: input.trademarkReference.trim(),
      categories: input.categories
        .split(",")
        .map((category) => category.trim())
        .filter(Boolean),
      description: input.description.trim(),
      documentName: input.documentName.trim(),
      confirmsAuthorization: input.confirmsAuthorization,
      status: "under_review",
      submittedAt: new Date().toISOString(),
    };

    registrations.unshift(registration);
    return { ...registration, categories: [...registration.categories] };
  },

  async loadReportData(signal: AbortSignal) {
    const catalogue = await catalogueService.getListings(signal);
    return {
      registrations: brandService.getRegistrations(),
      catalogue,
    };
  },
};
