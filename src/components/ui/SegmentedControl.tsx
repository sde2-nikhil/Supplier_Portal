import { cn } from "@/utils/cn";
import { useId } from "react";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

const SegmentedControl = <T extends string>({
  label,
  hideLabel = false,
  value,
  options,
  onChange,
  disabled = false,
  className,
}: SegmentedControlProps<T>) => {
  const name = useId();

  return (
    <fieldset disabled={disabled} className={cn("min-w-0", className)}>
      <legend
        className={cn(
          "mb-1.5 block text-sm font-medium text-foreground",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </legend>
      <div className="flex w-full flex-wrap gap-1 rounded-xl border border-border bg-hover p-1 sm:inline-flex sm:w-auto">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "relative min-w-0 flex-1 cursor-pointer rounded-lg px-3 py-2 text-center text-sm transition-[background-color,color,box-shadow] duration-200 sm:flex-none",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-foreground",
                "has-disabled:cursor-not-allowed has-disabled:opacity-60",
                checked
                  ? "bg-surface font-semibold text-foreground shadow-sm"
                  : "text-secondary-text hover:text-foreground",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="block truncate">{option.label}</span>
              {option.description && (
                <span className="block truncate text-xs font-normal text-secondary-text">
                  {option.description}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default SegmentedControl;
