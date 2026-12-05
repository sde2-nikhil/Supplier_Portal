import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { useId, type ComponentProps, type FC } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends Omit<
  ComponentProps<"select">,
  "onChange" | "value" | "children"
> {
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

const SelectField: FC<SelectFieldProps> = ({
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
  hint,
  containerClassName,
  className,
  id,
  ...props
}) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;
  const message = error || hint;

  return (
    <div className={cn("w-full min-w-0", containerClassName)}>
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "h-11 w-full cursor-pointer appearance-none truncate rounded-lg border bg-input pr-10 pl-3 text-base text-foreground transition-colors sm:text-sm",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error ? "border-danger" : "border-border hover:border-muted-text",
            !value && "text-muted-text",
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secondary-text" />
      </div>
      {message && (
        <p
          id={messageId}
          className={cn(
            "mt-1 text-xs",
            error ? "text-danger" : "text-secondary-text",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default SelectField;
