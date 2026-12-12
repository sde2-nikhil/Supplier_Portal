import FieldLabel from "@/components/common/FieldLabel";
import { cn } from "@/utils/cn";
import { sanitizeFieldValue } from "@/utils/sanitize.utils";
import { useId, useState, type ComponentProps, type FC } from "react";

const fieldClassName =
  "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

interface TextAreaFieldProps extends ComponentProps<"textarea"> {
  label: string;
  containerClassName?: string;
  showCount?: boolean;
  sanitize?: boolean;
}

const TextAreaField: FC<TextAreaFieldProps> = ({
  label,
  containerClassName,
  className,
  id,
  showCount = false,
  sanitize = true,
  onInput,
  onChange,
  ...props
}) => {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const [typedLength, setTypedLength] = useState(
    typeof props.defaultValue === "string" ? props.defaultValue.length : 0,
  );

  const length =
    typeof props.value === "string" ? props.value.length : typedLength;
  const counterVisible = showCount && props.maxLength !== undefined;

  return (
    <div className={cn("w-full", containerClassName)}>
      <FieldLabel fieldId={textareaId} label={label} />
      <div className="relative">
        <textarea
          id={textareaId}
          rows={3}
          className={cn(
            fieldClassName,
            "min-h-24 resize-none overflow-hidden",
            counterVisible && "pb-7",
            className,
          )}
          onInput={(e) => {
            if (sanitize)
              sanitizeFieldValue(e.currentTarget, { multiline: true });
            e.currentTarget.style.height = "auto";
            e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
            setTypedLength(e.currentTarget.value.length);
            onInput?.(e);
          }}
          onChange={(e) => {
            if (sanitize)
              sanitizeFieldValue(e.currentTarget, { multiline: true });
            onChange?.(e);
          }}
          {...props}
        />
        {counterVisible && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 bottom-2 text-xs tabular-nums",
              length >= (props.maxLength ?? Infinity)
                ? "text-danger"
                : "text-secondary-text",
            )}
          >
            {length}/{props.maxLength}
          </span>
        )}
      </div>
    </div>
  );
};

export default TextAreaField;
