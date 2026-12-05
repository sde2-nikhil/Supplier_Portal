import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { COUNTRIES } from "@/utils/countries.utils";
import { useId, type FC } from "react";

const SORTED_COUNTRIES = [...COUNTRIES].sort((a, b) =>
  a.name.localeCompare(b.name),
);

interface CountrySelectFieldProps {
  label: string;
  name: string;
  value: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

const CountrySelectField: FC<CountrySelectFieldProps> = ({
  label,
  name,
  value,
  error,
  hint,
  disabled,
  required,
  onChange,
  onBlur,
}) => {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          required={required}
          disabled={disabled}
          autoComplete="country-name"
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={cn(
            "h-11 w-full cursor-pointer appearance-none truncate rounded-lg border bg-input pr-10 pl-3 text-base text-foreground transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error ? "border-danger" : "border-border hover:border-muted-text",
            !value && "text-muted-text",
          )}
        >
          <option value="" disabled>
            Select a country
          </option>
          {SORTED_COUNTRIES.map((country) => (
            <option
              key={country.iso}
              value={country.name}
              className="text-foreground"
            >
              {country.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secondary-text"
        />
      </div>

      {message && (
        <p
          id={messageId}
          aria-live="polite"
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

export default CountrySelectField;
