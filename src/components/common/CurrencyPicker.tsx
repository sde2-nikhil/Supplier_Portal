import { CURRENCIES } from "@/features/business-settings/constants";
import type { CurrencyCode } from "@/features/business-settings/types";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface CurrencyPickerProps {
  name: string;
  value: CurrencyCode;
  disabled?: boolean;
  onChange: (value: CurrencyCode) => void;
}

const CurrencyPicker: FC<CurrencyPickerProps> = ({
  name,
  value,
  disabled,
  onChange,
}) => (
  <fieldset disabled={disabled} className="min-w-0 sm:col-span-2">
    <legend className="mb-1.5 block text-sm font-medium text-foreground">
      Default currency
    </legend>

    <div className="grid grid-cols-1 gap-3 min-[26rem]:grid-cols-3">
      {CURRENCIES.map((currency) => {
        const checked = currency.value === value;

        return (
          <label
            key={currency.value}
            className={cn(
              "group relative flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-[background-color,border-color,box-shadow,transform] duration-200",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground",
              "has-disabled:cursor-not-allowed has-disabled:opacity-60",
              checked
                ? "inverted border-primary shadow-md"
                : "border-border bg-surface hover:-translate-y-0.5 hover:border-muted-text hover:shadow-sm",
            )}
          >
            <input
              type="radio"
              name={name}
              value={currency.value}
              checked={checked}
              onChange={() => onChange(currency.value)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-lg border text-base font-semibold",
                checked ? "border-foreground/30" : "border-border bg-hover",
              )}
            >
              {currency.symbol}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">
                {currency.value}
              </span>
              <span className="block truncate text-xs text-secondary-text">
                {currency.name}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  </fieldset>
);

export default CurrencyPicker;
