import { STORAGE_KEYS } from "@/constants/storage.keys";
import {
  ACCESS_STATUSES,
  BLOCKING_STATUSES,
  EMPTY_BRAND_STATE,
  KEY,
  MAX_REGISTRATIONS,
  REGISTRATION_STATUSES,
  RELATIONSHIPS,
} from "@/features/brands/constants";
import type {
  BrandAccessDeniedState,
  BrandAccessRequest,
  BrandAccessStatus,
  BrandRegistration,
  BrandRegistrationInput,
  BrandRegistrationStatus,
  BrandRelationship,
  BrandReviewDecision,
  BrandStore,
  BrandWebsiteProfile,
  SupplierBrandState,
} from "@/features/brands/types";
import { normalize } from "@/features/brands/utils";
import { catalogueService } from "@/features/catalogue/catalogue.service";
import { storageService } from "@/services/storage.service";

const delay = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 300));

export const getSupplierKey = (supplierName: string) => normalize(supplierName);

export const parseCategories = (value: string): string[] =>
  value
    .split(",")
    .map((category) => category.trim().replace(/\s+/g, " "))
    .filter(Boolean);

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const isOptionalString = (value: unknown) =>
  value === undefined || typeof value === "string";

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

function validate(input: BrandRegistrationInput): string[] {
  const errors: string[] = [];
  const brandName = input.brandName.trim();
  const ownerName = input.ownerName.trim();
  const country = input.country.trim();
  const categories = parseCategories(input.categories);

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

function isAccessRequest(value: unknown): value is BrandAccessRequest {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    ACCESS_STATUSES.includes(value.status as BrandAccessStatus) &&
    typeof value.requestedAt === "string" &&
    isOptionalString(value.reviewedAt) &&
    isOptionalString(value.rejectionReason)
  );
}

function isRegistration(value: unknown): value is BrandRegistration {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.brandName === "string" &&
    typeof value.ownerName === "string" &&
    RELATIONSHIPS.includes(value.relationship as BrandRelationship) &&
    typeof value.country === "string" &&
    typeof value.website === "string" &&
    typeof value.trademarkReference === "string" &&
    isStringArray(value.categories) &&
    typeof value.description === "string" &&
    typeof value.documentName === "string" &&
    typeof value.confirmsAuthorization === "boolean" &&
    REGISTRATION_STATUSES.includes(value.status as BrandRegistrationStatus) &&
    typeof value.submittedAt === "string" &&
    isOptionalString(value.reviewedAt) &&
    isOptionalString(value.reviewNote)
  );
}

function isSupplierState(value: unknown): value is SupplierBrandState {
  return (
    isObject(value) &&
    (value.accessRequest === null || isAccessRequest(value.accessRequest)) &&
    typeof value.demoApproved === "boolean" &&
    Array.isArray(value.registrations) &&
    value.registrations.every(isRegistration)
  );
}

function isStore(value: unknown): value is BrandStore {
  return isObject(value) && Object.values(value).every(isSupplierState);
}

function parseStore(raw: string | null): BrandStore {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return isStore(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const readStore = () => parseStore(storageService.getString(KEY));

function requireSupplier(supplierKey: string) {
  if (!supplierKey.trim()) {
    throw new Error("Select a supplier account before managing brands.");
  }
}

function updateSupplier(
  supplierKey: string,
  updater: (current: SupplierBrandState) => SupplierBrandState,
): SupplierBrandState {
  requireSupplier(supplierKey);
  const store = readStore();
  const next = updater(store[supplierKey] ?? EMPTY_BRAND_STATE);
  storageService.set(KEY, { ...store, [supplierKey]: next });
  return next;
}

const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

const copyRegistration = (registration: BrandRegistration) => ({
  ...registration,
  categories: [...registration.categories],
});

export const hasBrandAccess = (state: SupplierBrandState) =>
  state.demoApproved || state.accessRequest?.status === "approved";

export const isBrandAccessDeniedState = (
  state: unknown,
): state is BrandAccessDeniedState =>
  isObject(state) && state.brandAccessDenied === true;

function assertCanRegister(state: SupplierBrandState, brandName: string) {
  if (!hasBrandAccess(state)) {
    throw new Error(
      "Brand access is not enabled for your account. Request access in Business settings.",
    );
  }
  if (
    state.registrations.some(
      (registration) =>
        normalize(registration.brandName) === normalize(brandName) &&
        BLOCKING_STATUSES.includes(registration.status),
    )
  ) {
    throw new Error("This brand is already approved or awaiting review.");
  }
  if (state.registrations.length >= MAX_REGISTRATIONS) {
    throw new Error(
      "Registration limit reached. Contact ARB support to add more brands.",
    );
  }
}

export const brandService = {
  subscribe: (listener: () => void) => storageService.subscribe(KEY, listener),

  getSnapshot: (): string | null => storageService.getString(KEY),

  parse: parseStore,

  getSupplierState: (supplierKey: string): SupplierBrandState =>
    (supplierKey && readStore()[supplierKey]) || EMPTY_BRAND_STATE,

  requestAccess: (supplierKey: string): BrandAccessRequest => {
    const request: BrandAccessRequest = {
      id: createId("BAR"),
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    updateSupplier(supplierKey, (current) => {
      if (current.accessRequest?.status === "pending")
        throw new Error("Your brand access request is already under review.");
      if (current.accessRequest?.status === "approved")
        throw new Error("Brand access is already enabled for your account.");
      return { ...current, accessRequest: request };
    });

    return request;
  },

  setDemoApproved: (supplierKey: string, value: boolean) => {
    updateSupplier(supplierKey, (current) => ({
      ...current,
      demoApproved: value,
    }));
  },

  reviewAccessRequest: (
    supplierKey: string,
    decision: "approved" | "rejected",
    reason?: string,
  ) => {
    updateSupplier(supplierKey, (current) => {
      if (current.accessRequest?.status !== "pending")
        throw new Error("There is no pending brand access request to review.");

      const cleanReason = reason?.trim();
      if (decision === "rejected" && !cleanReason)
        throw new Error("Give a reason when rejecting brand access.");

      return {
        ...current,
        accessRequest: {
          ...current.accessRequest,
          status: decision,
          reviewedAt: new Date().toISOString(),
          rejectionReason: decision === "rejected" ? cleanReason : undefined,
        },
      };
    });
  },

  async createRegistration(
    supplierKey: string,
    input: BrandRegistrationInput,
  ): Promise<BrandRegistration> {
    requireSupplier(supplierKey);
    const errors = validate(input);
    if (errors.length > 0) throw new Error(errors[0]);

    const brandName = input.brandName.trim().replace(/\s+/g, " ");
    assertCanRegister(brandService.getSupplierState(supplierKey), brandName);
    await delay();

    const registration: BrandRegistration = {
      id: createId("BR"),
      brandName,
      ownerName: input.ownerName.trim(),
      relationship: input.relationship,
      country: input.country.trim(),
      website: input.website.trim(),
      trademarkReference: input.trademarkReference.trim(),
      categories: parseCategories(input.categories),
      description: input.description.trim(),
      documentName: input.documentName.trim(),
      confirmsAuthorization: input.confirmsAuthorization,
      status: "under_review",
      submittedAt: new Date().toISOString(),
    };

    updateSupplier(supplierKey, (current) => {
      assertCanRegister(current, brandName);
      return {
        ...current,
        registrations: [registration, ...current.registrations],
      };
    });

    return copyRegistration(registration);
  },

  reviewRegistration: (
    supplierKey: string,
    registrationId: string,
    decision: BrandReviewDecision,
    note?: string,
  ) => {
    updateSupplier(supplierKey, (current) => {
      const target = current.registrations.find(
        (registration) => registration.id === registrationId,
      );
      if (!target) throw new Error("Brand registration not found.");
      if (target.status !== "under_review")
        throw new Error("Only registrations under review can be reviewed.");

      const cleanNote = note?.trim();
      if (decision !== "approved" && !cleanNote)
        throw new Error("Add a note explaining the decision.");

      return {
        ...current,
        registrations: current.registrations.map((registration) =>
          registration.id === registrationId
            ? {
                ...registration,
                status: decision,
                reviewedAt: new Date().toISOString(),
                reviewNote: cleanNote || undefined,
              }
            : registration,
        ),
      };
    });
  },

  async loadReportData(signal: AbortSignal) {
    const catalogue = await catalogueService.getListings(signal);
    return { catalogue };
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
};
