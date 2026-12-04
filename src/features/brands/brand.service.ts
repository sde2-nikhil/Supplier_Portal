import { STORAGE_KEYS } from "@/constants/storage.keys";
import type {
  BrandAccessDeniedState,
  BrandAccessStore,
  BrandRegistration,
  BrandRegistrationInput,
  BrandRelationship,
  BrandRequest,
  BrandRequestInput,
  BrandRequestStatus,
  BrandWebsiteProfile,
  SupplierBrandAccess,
} from "@/features/brands/types";
import { BRANDS } from "@/features/business-settings/constants";
import { catalogueService } from "@/features/catalogue/catalogue.service";
import { storageService } from "@/services/storage.service";

const KEY = STORAGE_KEYS.brandAccess;
const MAX_REQUESTS = 50;
const registrations: BrandRegistration[] = [];
const RELATIONSHIPS: readonly BrandRelationship[] = [
  "Manufacturer",
  "Authorized distributor",
  "Reseller",
];
const STATUSES: readonly BrandRequestStatus[] = [
  "pending",
  "approved",
  "rejected",
];

export const EMPTY_BRAND_ACCESS: SupplierBrandAccess = {
  requests: [],
  demoApproved: false,
};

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

function isProfile(value: unknown): value is BrandWebsiteProfile {
  if (!value || typeof value !== "object") return false;

  const profile = value as Partial<BrandWebsiteProfile>;
  const links = profile.socialLinks;

  return (
    typeof profile.brandName === "string" &&
    typeof profile.tagline === "string" &&
    typeof profile.description === "string" &&
    typeof profile.website === "string" &&
    typeof profile.contactEmail === "string" &&
    typeof profile.contactPhone === "string" &&
    typeof profile.logoFileName === "string" &&
    typeof profile.bannerFileName === "string" &&
    typeof profile.seoTitle === "string" &&
    typeof profile.seoDescription === "string" &&
    (profile.status === "draft" || profile.status === "published") &&
    typeof profile.updatedAt === "string" &&
    !!links &&
    typeof links.linkedin === "string" &&
    typeof links.instagram === "string" &&
    typeof links.facebook === "string" &&
    typeof links.youtube === "string"
  );
}

function isProfileList(value: unknown): value is BrandWebsiteProfile[] {
  return Array.isArray(value) && value.every(isProfile);
}

const normalize = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLocaleLowerCase();

export const getSupplierKey = (supplierName: string) => normalize(supplierName);

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const isOptionalString = (value: unknown) =>
  value === undefined || typeof value === "string";

const isOptionalStringArray = (value: unknown) =>
  value === undefined ||
  (Array.isArray(value) && value.every((item) => typeof item === "string"));

export const parseCategories = (value: string): string[] =>
  value
    .split(",")
    .map((category) => category.trim().replace(/\s+/g, " "))
    .filter(Boolean);

function isRequest(value: unknown): value is BrandRequest {
  if (!isObject(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.brandName === "string" &&
    RELATIONSHIPS.includes(value.relationship as BrandRelationship) &&
    typeof value.evidenceFileName === "string" &&
    isOptionalStringArray(value.categories) &&
    typeof value.evidenceFileName === "string" &&
    STATUSES.includes(value.status as BrandRequestStatus) &&
    typeof value.submittedAt === "string" &&
    isOptionalString(value.reviewedAt) &&
    isOptionalString(value.rejectionReason)
  );
}

function isSupplierAccess(value: unknown): value is SupplierBrandAccess {
  return (
    isObject(value) &&
    Array.isArray(value.requests) &&
    value.requests.every(isRequest) &&
    typeof value.demoApproved === "boolean"
  );
}

function isStore(value: unknown): value is BrandAccessStore {
  return isObject(value) && Object.values(value).every(isSupplierAccess);
}

function parseStore(raw: string | null): BrandAccessStore {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return isStore(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const readStore = () => parseStore(storageService.getString(KEY));

function updateSupplier(
  supplierKey: string,
  updater: (current: SupplierBrandAccess) => SupplierBrandAccess,
): SupplierBrandAccess {
  if (!supplierKey.trim()) {
    throw new Error("Select a supplier account before managing brand access.");
  }
  const store = readStore();
  const next = updater(store[supplierKey] ?? EMPTY_BRAND_ACCESS);
  storageService.set(KEY, { ...store, [supplierKey]: next });
  return next;
}

const createId = () =>
  `BRQ-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

export const hasBrandAccess = (access: SupplierBrandAccess) =>
  access.demoApproved ||
  access.requests.some((request) => request.status === "approved");

export const isBrandAccessDeniedState = (
  state: unknown,
): state is BrandAccessDeniedState =>
  isObject(state) && state.brandAccessDenied === true;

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

  getProfile(brandName: string): BrandWebsiteProfile | null {
    if (!brandName.trim()) return null;

    const profiles = storageService.get<BrandWebsiteProfile[]>(
      STORAGE_KEYS.brandWebsiteProfiles,
      [],
      isProfileList,
    );
    const profile = profiles.find(
      (item) => normalize(item.brandName) === normalize(brandName),
    );

    return profile
      ? { ...profile, socialLinks: { ...profile.socialLinks } }
      : null;
  },

  saveProfile(profile: BrandWebsiteProfile): boolean {
    if (!isProfile(profile) || !profile.brandName.trim()) {
      throw new Error("A valid brand profile is required.");
    }

    const profiles = storageService.get<BrandWebsiteProfile[]>(
      STORAGE_KEYS.brandWebsiteProfiles,
      [],
      isProfileList,
    );
    const nextProfiles = [
      { ...profile, brandName: profile.brandName.trim() },
      ...profiles.filter(
        (item) => normalize(item.brandName) !== normalize(profile.brandName),
      ),
    ];

    return storageService.set(STORAGE_KEYS.brandWebsiteProfiles, nextProfiles);
  },

  subscribe: (listener: () => void) => storageService.subscribe(KEY, listener),

  getSnapshot: (): string | null => storageService.getString(KEY),

  parse: parseStore,

  submitRequest: (
    supplierKey: string,
    input: BrandRequestInput,
  ): BrandRequest => {
    const brandName = input.brandName.trim().replace(/\s+/g, " ");
    const evidenceFileName = input.evidenceFileName.trim();

    if (!brandName) throw new Error("Proposed brand name is required.");
    if (brandName.length > 100)
      throw new Error("Proposed brand name must be 100 characters or fewer.");
    if (!RELATIONSHIPS.includes(input.relationship))
      throw new Error("Choose a valid relationship to the brand.");
    const categories = parseCategories(input.categories);
    if (categories.length === 0)
      throw new Error("Enter at least one category for this brand.");
    if (categories.length > 20)
      throw new Error("Enter no more than 20 categories per brand.");
    if (categories.some((category) => category.length > 80))
      throw new Error("Each category must be 80 characters or fewer.");
    if (
      new Set(categories.map((category) => category.toLocaleLowerCase()))
        .size !== categories.length
    )
      throw new Error("Remove duplicate categories.");
    if (!evidenceFileName)
      throw new Error("Attach brand authorization evidence.");
    if (evidenceFileName.length > 255)
      throw new Error("The evidence filename is too long.");

    const request: BrandRequest = {
      id: createId(),
      brandName,
      relationship: input.relationship,
      categories,
      evidenceFileName,
      status: "pending",
      submittedAt: new Date().toISOString(),
    };

    updateSupplier(supplierKey, (current) => {
      if (current.requests.some((item) => item.status === "pending")) {
        throw new Error(
          "A brand request is already under review. Wait for ARB's decision before submitting another.",
        );
      }
      if (
        current.requests.some(
          (item) =>
            item.status === "approved" &&
            normalize(item.brandName) === normalize(brandName),
        )
      ) {
        throw new Error("This brand is already approved for your account.");
      }
      if (current.requests.length >= MAX_REQUESTS) {
        throw new Error(
          "Request limit reached. Contact ARB support to add more brands.",
        );
      }
      return { ...current, requests: [request, ...current.requests] };
    });

    return request;
  },

  setDemoApproved: (supplierKey: string, value: boolean) => {
    updateSupplier(supplierKey, (current) => ({
      ...current,
      demoApproved: value,
    }));
  },

  reviewRequest: (
    supplierKey: string,
    requestId: string,
    decision: "approved" | "rejected",
    reason?: string,
  ) => {
    updateSupplier(supplierKey, (current) => {
      const target = current.requests.find((item) => item.id === requestId);
      if (!target) throw new Error("Brand request not found.");
      if (target.status !== "pending")
        throw new Error("Only pending brand requests can be reviewed.");

      const cleanReason = reason?.trim();
      if (decision === "rejected" && !cleanReason)
        throw new Error("Give a reason when rejecting a brand request.");

      return {
        ...current,
        requests: current.requests.map((item) =>
          item.id === requestId
            ? {
                ...item,
                status: decision,
                reviewedAt: new Date().toISOString(),
                rejectionReason:
                  decision === "rejected" ? cleanReason : undefined,
              }
            : item,
        ),
      };
    });
  },
};
