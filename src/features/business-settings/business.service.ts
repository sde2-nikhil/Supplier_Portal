import { STORAGE_KEYS, STORAGE_PREFIX } from "@/constants/storage.keys";
import { isAuthSession } from "@/features/auth/auth.utils";
import { SUPPLIER_ACCOUNTS } from "@/features/auth/supplierAccounts";
import type { SupplierAccount } from "@/features/auth/types";
import type {
  BusinessProfile,
  CreateBusinessProfileInput,
} from "@/features/business-settings/types";
import {
  cleanText,
  isSameBusiness,
  normalized,
  validateBusinessProfile,
} from "@/features/business-settings/utils";
import { storageService } from "@/services/storage.service";

const userKey = (mobile: string) =>
  `${STORAGE_PREFIX}business-profiles:${encodeURIComponent(mobile.trim())}`;

const isBusinessProfile = (value: unknown): value is BusinessProfile => {
  if (typeof value !== "object" || value === null) return false;

  const profile = value as Partial<BusinessProfile>;
  return (
    typeof profile.id === "string" &&
    typeof profile.name === "string" &&
    typeof profile.country === "string" &&
    typeof profile.verified === "boolean" &&
    typeof profile.registrationIdentifier === "string" &&
    typeof profile.capability === "string" &&
    typeof profile.contactName === "string" &&
    typeof profile.contactEmail === "string" &&
    (profile.currency === "INR" ||
      profile.currency === "USD" ||
      profile.currency === "EUR") &&
    typeof profile.createdAt === "string"
  );
};

const isBusinessProfileList = (value: unknown): value is BusinessProfile[] =>
  Array.isArray(value) && value.every(isBusinessProfile);

function readSavedProfiles(mobile: string): BusinessProfile[] {
  return storageService.get<BusinessProfile[]>(
    userKey(mobile),
    [],
    isBusinessProfileList,
  );
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `business-${crypto.randomUUID()}`
    : `business-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;

export const businessSerivce = {
  getProfiles(
    mobile: string,
    activeSupplier: SupplierAccount,
  ): BusinessProfile[] {
    const saved = readSavedProfiles(mobile);
    const active = saved.find((profile) =>
      isSameBusiness(profile, activeSupplier),
    ) ?? {
      ...activeSupplier,
      id: `active-${encodeURIComponent(
        `${normalized(activeSupplier.name)}-${normalized(activeSupplier.country)}`,
      )}`,
      registrationIdentifier: "",
      capability: "",
      contactName: "",
      contactEmail: "",
      currency: "INR" as const,
      createdAt: "",
    };

    return [
      active,
      ...saved.filter((profile) => !isSameBusiness(profile, active)),
    ];
  },

  getKnownProfiles(
    mobile: string,
    activeSupplier: SupplierAccount,
  ): Pick<SupplierAccount, "name" | "country">[] {
    return [...SUPPLIER_ACCOUNTS, ...this.getProfiles(mobile, activeSupplier)];
  },

  createProfile(
    mobile: string,
    input: CreateBusinessProfileInput,
    activeSupplier: SupplierAccount,
  ): BusinessProfile {
    const errors = validateBusinessProfile(
      input,
      this.getKnownProfiles(mobile, activeSupplier),
    );
    const firstError = Object.values(errors).find(Boolean);
    if (firstError) throw new Error(firstError);

    const profile: BusinessProfile = {
      id: createId(),
      name: cleanText(input.name),
      country: cleanText(input.country),
      verified: false,
      registrationIdentifier: cleanText(input.registrationIdentifier),
      capability: cleanText(input.capability),
      contactName: cleanText(input.contactName),
      contactEmail: cleanText(input.contactEmail).toLowerCase(),
      currency: input.currency,
      createdAt: new Date().toISOString(),
    };

    const saved = readSavedProfiles(mobile);
    const persisted = storageService.set(userKey(mobile), [profile, ...saved]);

    if (!persisted) {
      throw new Error(
        "The profile could not be saved. Check browser storage and try again.",
      );
    }

    return profile;
  },
};

export const getActiveSupplierMockScope = (): string => {
  const session = storageService.get(STORAGE_KEYS.session, null, isAuthSession);

  if (!session) {
    throw new Error("Sign in before accessing supplier mock data.");
  }

  return [
    encodeURIComponent(session.user.mobile),
    encodeURIComponent(session.supplier.name.trim().toLocaleLowerCase()),
    encodeURIComponent(session.supplier.country.trim().toLocaleLowerCase()),
  ].join(":");
};

export const supplierMockStorageKey = (collection: string): string =>
  `supplier-mock:${getActiveSupplierMockScope()}:${collection}`;
