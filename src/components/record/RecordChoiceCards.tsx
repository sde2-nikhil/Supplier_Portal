import { CheckMarkIcon } from "@/assets/icons/icons";
import type { RecordIcon } from "@/components/record/types";
import { cn } from "@/utils/cn";
import { useId, type ReactNode } from "react";

export interface RecordChoiceOption<T extends string> {
  value: T;
  label: string;
  description?: ReactNode;
  icon?: RecordIcon;
  disabled?: boolean;
}

interface RecordChoiceCardsProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  value: T;
  options: readonly RecordChoiceOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  columns?: 2 | 3;
  className?: string;
}

const RecordChoiceCards = <T extends string>({
  label,
  hideLabel = false,
  value,
  options,
  onChange,
  disabled = false,
  columns = 2,
  className,
}: RecordChoiceCardsProps<T>) => {
  const name = useId();

  return (
    <fieldset disabled={disabled} className={cn("min-w-0", className)}>
      <legend
        className={cn(
          "mb-2 block text-sm font-medium text-foreground",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </legend>
      <div
        className={cn(
          "grid gap-3",
          columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {options.map((option) => {
          const checked = option.value === value;
          const Icon = option.icon;
          return (
            <label
              key={option.value}
              className={cn(
                "group relative flex cursor-pointer gap-3 rounded-xl border p-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-200",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground",
                "has-disabled:cursor-not-allowed has-disabled:opacity-60",
                checked
                  ? "border-primary bg-hover shadow-sm"
                  : "border-border bg-surface hover:-translate-y-0.5 hover:border-foreground/40",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                disabled={option.disabled}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {Icon && (
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                    checked ? "inverted" : "bg-hover text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-0.5 block text-xs text-secondary-text">
                    {option.description}
                  </span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-200",
                  checked
                    ? "scale-100 border-primary bg-primary text-primary-foreground"
                    : "scale-90 border-border",
                )}
              >
                {checked && <CheckMarkIcon className="size-3" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default RecordChoiceCards;
