import type { ComponentProps, FC } from "react";
import type { Size, Variant } from "@/components/ui/types";
import { cn } from "@/utils/cn";
import { SpinnerIcon } from "@/components/ui/icons";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "border border-primary bg-primary text-primary-foreground hover:bg-surface hover:text-foreground",
  secondary:
    "border border-border bg-surface text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
  ghost: "text-foreground hover-invert",
};

const SIZES: Record<Size, string> = {
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-sm",
};

const Button: FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-60",
        VARIANTS[variant],
        SIZES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading && <SpinnerIcon className="size-4 motion-safe:animate-spin" />}
      {children}
    </button>
  );
};

export default Button;
