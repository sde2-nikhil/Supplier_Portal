import { TZ_TO_ISO } from "@/constants/countries";
import {
  COUNTRY_TO_LANGUAGE,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  type LanguageCode,
} from "@/i18n/languages";
import { normalizeLanguage } from "@/i18n/utils";
import { storageService } from "@/services/storage.service";

export const readSavedLanguage = (): LanguageCode | null => {
  try {
    return normalizeLanguage(storageService.get(LANGUAGE_STORAGE_KEY, null));
  } catch {
    return null;
  }
};

export const saveLanguage = (code: LanguageCode): void => {
  try {
    storageService.set(LANGUAGE_STORAGE_KEY, code);
  } catch (error) {
    console.info("Error saving language:", error);
  }
};

const fromLocation = (): LanguageCode | null => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const country = TZ_TO_ISO[tz];

    if (country === "IN") return "en";

    return country ? (COUNTRY_TO_LANGUAGE[country] ?? null) : null;
  } catch {
    return null;
  }
};

const fromBrowser = (): LanguageCode | null => {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = normalizeLanguage(tag);
    if (code) return code;
  }
  return null;
};

export const detectLanguage = (): LanguageCode => {
  return (
    readSavedLanguage() ?? fromLocation() ?? fromBrowser() ?? DEFAULT_LANGUAGE
  );
};
