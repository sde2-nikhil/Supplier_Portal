import { cn } from "@/utils/cn";
import {
  containsCode,
  isSanitizableInput,
  notifyUnsafeInput,
  sanitizeFieldValue,
} from "@/utils/sanitize.utils";
import { useId, type ComponentProps, type FC, type ReactNode } from "react";

export interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  hideLabel?: boolean;
  error?: string | null;
  hint?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  containerClassName?: string;
  centerMessage?: boolean;
  reserveMessageSpace?: boolean;
  sanitize?: boolean;
  plainText?: boolean;
}

const TextField: FC<TextFieldProps> = ({
  label,
  hideLabel = false,
  error,
  hint,
  startAdornment,
  endAdornment,
  containerClassName,
  className,
  id,
  disabled,
  centerMessage = false,
  reserveMessageSpace = false,
  sanitize = true,
  plainText = false,
  onChange,
  type,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;
  const message = error || hint;
  const showMessageRow = Boolean(message) || reserveMessageSpace;

  return (
    <div className={cn("w-full", containerClassName)}>
      <label
        htmlFor={inputId}
        className={cn(
          "mb-1.5 block text-sm font-medium text-foreground",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </label>

      <div
        className={cn(
          "flex h-11 items-center gap-3 rounded-lg border bg-input px-3 transition-colors",
          "has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-foreground",
          error ? "border-danger" : "border-border hover:border-muted-text",
          disabled && "opacity-60",
        )}
      >
        {startAdornment}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={showMessageRow ? messageId : undefined}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-text",
            className,
          )}
          type={type}
          onChange={(event) => {
            const el = event.currentTarget;
            if (sanitize && isSanitizableInput(type)) {
              sanitizeFieldValue(el);
            }
            if (plainText && containsCode(el.value)) {
              notifyUnsafeInput(
                "Symbols like { } < > aren't allowed here. Please enter plain text.",
              );
              if (typeof props.value === "string") {
                el.value = props.value;
                return;
              }
              el.value = el.value.replace(/[{}<>`\\]|=>|\$\{/g, "");
            }
            onChange?.(event);
          }}
          {...props}
        />
        {endAdornment}
      </div>

      {showMessageRow && (
        <div
          id={messageId}
          aria-live="polite"
          className={cn(
            "mt-1 text-xs",
            reserveMessageSpace && "min-h-4",
            error ? "text-danger" : "text-secondary-text",
            centerMessage && "text-center",
          )}
        >
          {message}
        </div>
      )}
    </div>
  );
};

export default TextField;
