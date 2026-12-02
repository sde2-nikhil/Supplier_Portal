import FlagIcon from "@/components/common/FlagIcon";
import PopupSelect from "@/components/ui/PopupSelect";
import SelectChevron from "@/components/ui/SelectChevron";
import { POPUP_WIDTH } from "@/constants/countries";
import { SEARCH } from "@/constants/languages";
import type { Country } from "@/types/country.utils.types";
import { cn } from "@/utils/cn";
import { COUNTRIES, getCountry } from "@/utils/countries.utils";
import { type FC } from "react";

interface CountryCodeSelectProps {
  value: string;
  onChange: (iso: string) => void;
  disabled?: boolean;
  className?: string;
}

const CountryCodeSelect: FC<CountryCodeSelectProps> = ({
  value,
  onChange,
  disabled = false,
  className,
}) => {
  const selected = getCountry(value);

  return (
    <PopupSelect<Country>
      items={COUNTRIES}
      getKey={(country) => country.iso}
      value={selected.iso}
      onSelect={(country) => onChange(country.iso)}
      label="Countries"
      triggerLabel={`Country code, ${selected.name} +${selected.dial}`}
      disabled={disabled}
      popupWidth={POPUP_WIDTH}
      align="start"
      search={SEARCH}
      optionClassName="flex items-center gap-3"
      triggerClassName={cn(
        "flex shrink-0 items-center gap-1.5 rounded-md text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      renderTrigger={({ open }) => (
        <>
          <FlagIcon iso={selected.iso} />
          <span className="text-base font-medium">+{selected.dial}</span>
          <SelectChevron open={open} />
        </>
      )}
      renderOption={(country) => (
        <>
          <FlagIcon iso={country.iso} />
          <span className="min-w-0 flex-1 truncate">{country.name}</span>
          <span className="shrink-0 text-secondary-text tabular-nums">
            +{country.dial}
          </span>
        </>
      )}
    />
  );
};

export default CountryCodeSelect;
