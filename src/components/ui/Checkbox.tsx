import { cn } from "@/utils/cn";
import { type ComponentProps, type FC, type ReactNode } from "react";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
  containerClassName?: string;
}

const Checkbox: FC<CheckboxProps> = ({
  label,
  className,
  containerClassName,
  disabled,
  ...props
}) => {
  return (
    <label
      className={cn(
        "flex items-start gap-2 text-sm leading-5 text-secondary-text",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        containerClassName,
      )}
    >
      <input
        type="checkbox"
        disabled={disabled}
        className={cn(
          "mt-0.5 size-4 shrink-0 cursor-[inherit] accent-primary",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          className,
        )}
        {...props}
      />
      <span className="min-w-0">{label}</span>
    </label>
  );
};

export default Checkbox;
