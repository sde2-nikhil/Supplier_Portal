import { cn } from "@/utils/cn";
import { type FC } from "react";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
  id?: string;
  describedBy?: string;
}

const Switch: FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  size = "md",
  className,
  id,
  describedBy,
}) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    aria-describedby={describedBy}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      "relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
      "disabled:cursor-not-allowed disabled:opacity-50",
      size === "md" ? "h-6 w-11" : "h-5 w-9",
      checked ? "border-primary bg-primary" : "border-border bg-hover",
      className,
    )}
  >
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-1/2 left-0.5 -translate-y-1/2 rounded-full shadow-sm transition-transform duration-200 ease-out",
        size === "md" ? "size-4.5" : "size-3.5",
        checked
          ? cn(
              "bg-primary-foreground",
              size === "md" ? "translate-x-5" : "translate-x-4",
            )
          : "translate-x-0 bg-surface ring-1 ring-border",
      )}
    />
  </button>
);

export default Switch;
