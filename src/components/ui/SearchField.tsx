import { CloseIcon, SearchIcon } from "@/assets/icons/icons";
import { cn } from "@/utils/cn";
import {
  sanitizeFieldValue,
  sanitizeSearchQuery,
} from "@/utils/sanitize.utils";
import {
  useImperativeHandle,
  forwardRef,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
} from "react";

interface SearchFieldProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "onChange" | "onSubmit"
> {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  clearable?: boolean;
  sanitize?: boolean;
}

const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      className,
      value,
      onChange,
      onSubmit,
      onKeyDown,
      clearable = true,
      sanitize = true,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(forwardedRef, () => inputRef.current!, []);

    const accessibleLabel =
      inputProps["aria-label"] ?? inputProps.placeholder ?? "Search";

    const canClear =
      clearable &&
      value.length > 0 &&
      !inputProps.disabled &&
      !inputProps.readOnly;

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      if (event.key === "Enter" && !event.nativeEvent.isComposing) {
        event.preventDefault();
        const raw = inputRef.current?.value ?? value;
        onSubmit?.(sanitize ? sanitizeSearchQuery(raw) : raw);
        inputRef.current?.blur();
      }
    };

    return (
      <label
        className={cn(
          "flex h-11 min-w-0 items-center gap-2 rounded-lg border border-border bg-input px-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
          className,
        )}
      >
        <SearchIcon className="size-4 shrink-0 text-secondary-text" />

        <input
          {...inputProps}
          ref={inputRef}
          type="search"
          aria-label={accessibleLabel}
          value={value}
          onChange={(event) =>
            onChange(
              sanitize
                ? sanitizeFieldValue(event.currentTarget)
                : event.currentTarget.value,
            )
          }
          onKeyDown={handleKeyDown}
          className="search-field-input min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm focus:outline-none focus-visible:outline-none"
        />

        {canClear && (
          <button
            type="button"
            aria-label="Clear search"
            title="Clear search"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-text hover-invert"
          >
            <CloseIcon className="size-4" />
          </button>
        )}
      </label>
    );
  },
);

SearchField.displayName = "SearchField";

export default SearchField;
