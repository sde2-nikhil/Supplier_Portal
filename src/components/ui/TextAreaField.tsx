import { cn } from "@/utils/cn";
import { useId, type ComponentProps, type FC } from "react";

const fieldClassName =
  "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

interface TextAreaFieldProps extends ComponentProps<"textarea"> {
  label: string;
  containerClassName?: string;
}

const TextAreaField: FC<TextAreaFieldProps> = ({
  label,
  containerClassName,
  className,
  id,
  ...props
}) => {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={cn("w-full", containerClassName)}>
      <label
        htmlFor={textareaId}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>
      <textarea
        id={textareaId}
        rows={3}
        className={cn(
          fieldClassName,
          "min-h-24 resize-none overflow-hidden",
          className,
        )}
        onInput={(e) => {
          e.currentTarget.style.height = "auto";
          e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
        }}
        {...props}
      />
    </div>
  );
};

export default TextAreaField;
