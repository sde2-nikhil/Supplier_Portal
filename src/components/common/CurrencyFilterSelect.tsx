import PopupSelect from "@/components/ui/PopupSelect";
import SelectChevron from "@/components/ui/SelectChevron";
import type { CurrencyOption } from "@/types/currency.utils.types";
import { cn } from "@/utils/cn";
import { CURRENCY_FILTER_OPTIONS } from "@/utils/currency.utils";

interface CurrencyFilterSelectProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options?: readonly CurrencyOption[];
  label?: string;
  disabled?: boolean;
  containerClassName?: string;
  density?: "default" | "compact";
}

const SymbolChip = ({
  symbol,
  active,
}: {
  symbol: string;
  active?: boolean;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "flex size-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold",
      active ? "border-current/30" : "border-border bg-hover text-foreground",
    )}
  >
    {symbol}
  </span>
);

const CurrencyFilterSelect = <T extends string>({
  value,
  onChange,
  options = CURRENCY_FILTER_OPTIONS,
  label = "Filter by currency",
  disabled = false,
  containerClassName,
  density = "default",
}: CurrencyFilterSelectProps<T>) => (
  <PopupSelect<CurrencyOption>
    items={options}
    getKey={(option) => option.value}
    value={value}
    onSelect={(option) => onChange(option.value as T)}
    label={label}
    disabled={disabled}
    containerClassName={containerClassName}
    search={
      options.length > 6
        ? {
            placeholder: "Search currency",
            emptyText: "No currency found",
            filter: (option, query) =>
              `${option.name} ${option.code} ${option.symbol}`
                .toLowerCase()
                .includes(query),
          }
        : undefined
    }
    triggerClassName={cn(
      "flex w-full items-center gap-2 border border-border bg-input text-left disabled:cursor-not-allowed disabled:opacity-50",
      density === "compact"
        ? "h-8 rounded-md px-2 text-xs"
        : "h-11 rounded-lg px-3 text-sm",
    )}
    renderTrigger={({ open, selected }) => (
      <>
        <SymbolChip symbol={selected?.symbol ?? "¤"} />
        <span className="min-w-0 flex-1 truncate">
          {selected?.name ?? "Currency"}
        </span>
        <SelectChevron open={open} />
      </>
    )}
    renderOption={(option, { selected }) => (
      <span className="flex min-w-0 items-center gap-2">
        <SymbolChip symbol={option.symbol} active={selected} />
        <span className="min-w-0 flex-1 truncate">{option.name}</span>
        {option.value !== "all" && (
          <span className="shrink-0 text-xs opacity-70">{option.code}</span>
        )}
      </span>
    )}
  />
);

export default CurrencyFilterSelect;
