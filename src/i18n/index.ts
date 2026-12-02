import { detectLanguage, saveLanguage } from "@/i18n/detect";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  LANGUAGES,
  type LanguageCode,
} from "@/i18n/languages";
import { getLanguage, normalizeLanguage } from "@/i18n/utils";
import i18n from "i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";
import en from "@/i18n/locales/en.json";

i18n.on("languageChanged", (lng) => {
  const { code, dir } = getLanguage(lng);
  document.documentElement.lang = code;
  document.documentElement.dir = dir;
});

export const i18nReady = i18n
  .use(resourcesToBackend((lng: string) => import(`./locales/${lng}.json`)))
  .use(initReactI18next)
  .init({
    lng: detectLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: LANGUAGES.map((l) => l.code),
    load: "languageOnly",
    ns: ["translation"],
    defaultNS: "translation",
    resources: { en: { translation: en } },
    partialBundledLanguages: true,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

let latestRequest = 0;

export async function setLanguage(code: LanguageCode): Promise<void> {
  const request = ++latestRequest;

  await i18n.changeLanguage(code);

  if (!i18n.hasResourceBundle(code, "translation")) {
    throw new Error(`Missing resource bundle for language: ${code}`);
  }

  if (request !== latestRequest) return;

  await i18n.changeLanguage(code);

  saveLanguage(code);
}

window.addEventListener("storage", (event) => {
  if (event.key !== LANGUAGE_STORAGE_KEY) return;

  const next = normalizeLanguage(event.newValue);
  if (next && next !== i18n.resolvedLanguage) {
    void i18n.changeLanguage(next).catch(() => {});
  }
});

export default i18n;
