import type { SupplierAccount } from "@/features/auth/types";
import {
  CURRENCIES,
  FIELD_LIMITS,
  INITIAL_VALUES,
  NOT_PROVIDED,
  SETTINGS_TABS,
} from "@/features/business-settings/constants";
import type {
  BusinessCreatedLocationState,
  BusinessProfileErrors,
  CreateBusinessProfileInput,
  NewBusinessLocationState,
  SettingsTab,
} from "@/features/business-settings/types";
import { cn } from "@/utils/cn";
import { COUNTRIES } from "@/utils/countries.utils";

export const isSettingsTab = (value: string | null): value is SettingsTab =>
  SETTINGS_TABS.some((tab) => tab.value === value);

export const filterClass = (active: boolean) =>
  cn(
    "h-9 max-w-full truncate rounded-full border px-4 text-sm transition-colors",
    active
      ? "inverted border-primary font-semibold"
      : "border-border text-secondary-text hover-invert",
  );

export const normalized = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLocaleLowerCase();

export const cleanText = (value: string) => value.trim().replace(/\s+/g, " ");

export const isProvided = (value: string | undefined | null): value is string =>
  Boolean(value && value.trim() && value.trim() !== NOT_PROVIDED);

export const isSameBusiness = (
  a: Pick<SupplierAccount, "name" | "country">,
  b: Pick<SupplierAccount, "name" | "country">,
) =>
  normalized(a.name) === normalized(b.name) &&
  normalized(a.country) === normalized(b.country);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const PERSON_NAME = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]*$/u;
const REGISTRATION_ID = /^[A-Za-z0-9][A-Za-z0-9 ./-]*$/;

const COUNTRY_NAMES = new Set(COUNTRIES.map((c) => normalized(c.name)));

export function validateBusinessProfile(
  input: CreateBusinessProfileInput,
  existing: readonly Pick<SupplierAccount, "name" | "country">[] = [],
): BusinessProfileErrors {
  const errors: BusinessProfileErrors = {};

  const name = cleanText(input.name);
  const country = cleanText(input.country);
  const registrationIdentifier = cleanText(input.registrationIdentifier);
  const capability = cleanText(input.capability);
  const contactName = cleanText(input.contactName);
  const contactEmail = cleanText(input.contactEmail);

  if (!name) {
    errors.name = "Enter the legal business name.";
  } else if (name.length < 2 || name.length > FIELD_LIMITS.name) {
    errors.name = `Business name must be 2–${FIELD_LIMITS.name} characters.`;
  } else if (!HAS_LETTER_OR_DIGIT.test(name)) {
    errors.name = "Business name must contain letters or numbers.";
  }

  if (!country) {
    errors.country = "Select the country where this business is registered.";
  } else if (
    country.length > FIELD_LIMITS.country ||
    !COUNTRY_NAMES.has(normalized(country))
  ) {
    errors.country = "Select a country from the list.";
  }

  if (
    !errors.name &&
    !errors.country &&
    existing.some((profile) => isSameBusiness(profile, { name, country }))
  ) {
    errors.name = `A profile for “${name}” in ${country} already exists.`;
  }

  if (registrationIdentifier) {
    if (registrationIdentifier.length > FIELD_LIMITS.registrationIdentifier) {
      errors.registrationIdentifier = `Use ${FIELD_LIMITS.registrationIdentifier} characters or fewer.`;
    } else if (!REGISTRATION_ID.test(registrationIdentifier)) {
      errors.registrationIdentifier =
        "Use letters, numbers, spaces, dots, dashes or slashes only.";
    }
  }

  if (capability.length > FIELD_LIMITS.capability) {
    errors.capability = `Use ${FIELD_LIMITS.capability} characters or fewer.`;
  }

  if (!contactName) {
    errors.contactName = "Enter the primary contact's name.";
  } else if (contactName.length > FIELD_LIMITS.contactName) {
    errors.contactName = `Use ${FIELD_LIMITS.contactName} characters or fewer.`;
  } else if (!PERSON_NAME.test(contactName)) {
    errors.contactName = "Use letters, spaces, apostrophes or hyphens only.";
  }

  if (!contactEmail) {
    errors.contactEmail = "Enter a business contact email.";
  } else if (
    contactEmail.length > FIELD_LIMITS.contactEmail ||
    !EMAIL_PATTERN.test(contactEmail)
  ) {
    errors.contactEmail = "Enter a valid email, like name@company.com.";
  }

  if (!CURRENCIES.some((currency) => currency.value === input.currency)) {
    errors.currency = "Choose a supported currency.";
  }

  return errors;
}

export const hasErrors = (errors: BusinessProfileErrors) =>
  Object.values(errors).some(Boolean);

export const isFormDirty = (values: CreateBusinessProfileInput) =>
  (Object.keys(INITIAL_VALUES) as (keyof CreateBusinessProfileInput)[]).some(
    (key) => cleanText(values[key]) !== cleanText(INITIAL_VALUES[key]),
  );

export const isNewBusinessLocationState = (
  value: unknown,
): value is NewBusinessLocationState =>
  typeof value === "object" &&
  value !== null &&
  (value as Partial<NewBusinessLocationState>).from === "business-settings";

export const isBusinessCreatedLocationState = (
  value: unknown,
): value is BusinessCreatedLocationState =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<BusinessCreatedLocationState>).createdBusiness ===
    "string";
