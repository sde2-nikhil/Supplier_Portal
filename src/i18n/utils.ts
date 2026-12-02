import { LANGUAGES, type LanguageCode } from "@/i18n/languages";
import type { Language } from "@/i18n/types";

export const normalizeLanguage = (tag?: string | null): LanguageCode | null => {
  const base = tag?.toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.find((l) => l.code === base)?.code ?? null;
};

export const getLanguage = (tag?: string | null): Language =>
  LANGUAGES.find((l) => l.code === normalizeLanguage(tag)) ?? LANGUAGES[0];

export const matchLanguage = (language: Language, query: string) =>
  language.name.toLowerCase().includes(query) ||
  language.nativeName.toLowerCase().includes(query) ||
  language.code.startsWith(query);
