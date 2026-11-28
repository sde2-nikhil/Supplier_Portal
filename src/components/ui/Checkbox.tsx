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
  ...props
}) => {
  return (
    <label
      className={cn(
        "flex items-start gap-2 text-sm text-secondary-text",
        containerClassName,
      )}
    >
      <input
        type="checkbox"
        className={cn(
          "mt-1 size-4 accent-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
          className,
        )}
        {...props}
      />
      <span>{label}</span>
    </label>
  );
};

export default Checkbox;
