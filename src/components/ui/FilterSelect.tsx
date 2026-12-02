import { SettingsIcon } from "@/components/ui/icons";
import PopupSelect from "@/components/ui/PopupSelect";
import SelectChevron from "@/components/ui/SelectChevron";
import { cn } from "@/utils/cn";
import { type ReactNode } from "react";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly FilterOption<T>[];
  label: string;
  disabled?: boolean;
  name?: string;
  containerClassName?: string;
  isIcon?: boolean;
  density?: "default" | "compact";
  footer?: ReactNode;
  onFooterClick?: () => void;
}

const FilterSelect = <T extends string>({
  value,
  onChange,
  options,
  label,
  disabled = false,
  name,
  containerClassName,
  isIcon = true,
  density = "default",
  footer,
  onFooterClick,
}: FilterSelectProps<T>) => {
  return (
    <PopupSelect<FilterOption<T>>
      items={options}
      getKey={(option) => option.value}
      value={value}
      onSelect={(option) => onChange(option.value)}
      label={label}
      disabled={disabled}
      name={name}
      containerClassName={containerClassName}
      footer={footer}
      onFooterClick={onFooterClick}
      triggerClassName={cn(
        "flex w-full items-center gap-2 border border-border bg-input text-left disabled:cursor-not-allowed disabled:opacity-50",
        density === "compact"
          ? "h-8 rounded-md px-2 text-xs"
          : "h-11 rounded-lg px-3 text-sm",
      )}
      renderTrigger={({ open, selected }) => (
        <>
          {isIcon && (
            <SettingsIcon className="size-4 shrink-0 text-secondary-text" />
          )}
          <span className="min-w-0 flex-1 truncate">
            {selected?.label ?? "Select an option"}
          </span>
          <SelectChevron open={open} />
        </>
      )}
      renderOption={(option) => option.label}
    />
  );
};

export default FilterSelect;
