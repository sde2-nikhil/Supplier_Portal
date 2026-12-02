import FlagIcon from "@/components/common/FlagIcon";
import type { PopupSelectSearch } from "@/components/ui/PopupSelect";
import PopupSelect from "@/components/ui/PopupSelect";
import SelectChevron from "@/components/ui/SelectChevron";
import { TRIGGER, WIDTH } from "@/constants/languages";
import { useLanguage } from "@/hooks/useLanguage";
import { LANGUAGES, type LanguageCode } from "@/i18n/languages";
import type { Language } from "@/i18n/types";
import { getLanguage, matchLanguage } from "@/i18n/utils";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { useTranslation } from "react-i18next";

export type Variant = "full" | "compact" | "icon";

interface LanguageSelectProps {
  variant?: Variant;
  className?: string;
  value?: LanguageCode;
  onChange?: (code: LanguageCode) => void | Promise<void>;
  disabled?: boolean;
}

const LanguageSelect: FC<LanguageSelectProps> = ({
  variant = "compact",
  className,
  value,
  onChange,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const app = useLanguage();
  const current = value ? getLanguage(value) : app.current;

  const search: PopupSelectSearch<Language> = {
    placeholder: t("common.searchLanguage"),
    emptyText: t("common.noResults"),
    filter: matchLanguage,
  };

  return (
    <PopupSelect<Language>
      items={LANGUAGES}
      getKey={(language) => language.code}
      value={current.code}
      onSelect={(language) => {
        const code = language.code as LanguageCode;
        return onChange ? onChange(code) : app.change(code);
      }}
      label={t("common.language")}
      triggerLabel={`${t("common.language")}: ${current.name}`}
      errorText={t("common.languageLoadError")}
      disabled={disabled}
      popupWidth={WIDTH}
      align="end"
      search={search}
      containerClassName="shrink-0"
      optionClassName="flex items-center gap-3"
      triggerClassName={cn(
        "inline-flex shrink-0 items-center text-foreground transition-colors hover-invert disabled:cursor-not-allowed disabled:opacity-50",
        TRIGGER[variant],
        className,
      )}
      renderTrigger={({ open }) => (
        <>
          <FlagIcon iso={current.flag} className="text-lg" />
          {variant === "full" && (
            <span lang={current.code} className="max-w-32 truncate">
              {current.nativeName}
            </span>
          )}
          {variant === "compact" && (
            <span className="font-medium uppercase">{current.code}</span>
          )}
          {variant !== "icon" && <SelectChevron open={open} />}
        </>
      )}
      renderOption={(language) => (
        <>
          <FlagIcon iso={language.flag} />
          <span className="min-w-0 flex-1">
            <span lang={language.code} className="block truncate">
              {language.nativeName}
            </span>
            {language.nativeName !== language.name && (
              <span className="block truncate text-xs font-normal text-secondary-text">
                {language.name}
              </span>
            )}
          </span>
        </>
      )}
    />
  );
};

export default LanguageSelect;
