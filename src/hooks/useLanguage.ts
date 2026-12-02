import { setLanguage } from "@/i18n";
import { LANGUAGES } from "@/i18n/languages";
import { getLanguage } from "@/i18n/utils";
import { useTranslation } from "react-i18next";

export const useLanguage = () => {
  const { i18n } = useTranslation();

  return {
    current: getLanguage(i18n.resolvedLanguage ?? i18n.language),
    languages: LANGUAGES,
    change: setLanguage,
  };
};
