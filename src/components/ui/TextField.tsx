import { cn } from "@/utils/cn";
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
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;
  const message = error || hint;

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
          "flex h-12 items-center gap-3 rounded-lg border bg-input px-3 transition-colors",
          "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
          error ? "border-danger" : "border-border hover:border-muted-text",
          disabled && "opacity-60",
        )}
      >
        {startAdornment}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-text",
            className,
          )}
          {...props}
        />
        {endAdornment}
      </div>

      <div
        id={messageId}
        aria-live="polite"
        className={cn(
          "mt-1.5 min-h-4 text-xs",
          error ? "text-danger" : "text-secondary-text",
          centerMessage && "text-center",
        )}
      >
        {message}
      </div>
    </div>
  );
};

export default TextField;
