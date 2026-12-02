import { STORAGE_KEYS, STORAGE_PREFIX } from "@/constants/storage.keys";
import type { Language } from "@/i18n/types";

export const LANGUAGES = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "gb",
    dir: "ltr",
  },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "in", dir: "ltr" },
  {
    code: "zh",
    name: "Chinese",
    nativeName: "简体中文",
    flag: "cn",
    dir: "ltr",
  },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", flag: "np", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "bd", dir: "ltr" },
  {
    code: "ja",
    name: "Japanese",
    nativeName: "日本語",
    flag: "jp",
    dir: "ltr",
  },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "kr", dir: "ltr" },
  { code: "th", name: "Thai", nativeName: "ไทย", flag: "th", dir: "ltr" },
] as const satisfies readonly Language[];

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: LanguageCode = "en";
export const LANGUAGE_STORAGE_KEY = `${STORAGE_PREFIX}${STORAGE_KEYS.sp_language}`;

export const COUNTRY_TO_LANGUAGE: Record<string, LanguageCode> = {
  IN: "hi",
  NP: "ne",
  BD: "bn",
  CN: "zh",
  HK: "zh",
  MO: "zh",
  TW: "zh",
  JP: "ja",
  KR: "ko",
  TH: "th",
};
