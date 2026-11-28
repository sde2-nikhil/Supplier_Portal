import { cn } from "@/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "md" | "lg";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border border-primary bg-primary text-primary-foreground hover:bg-surface hover:text-foreground",
  secondary:
    "border border-border bg-surface text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
  outline:
    "border border-foreground bg-transparent text-foreground hover:bg-primary hover:text-primary-foreground",
  ghost: "text-foreground hover:bg-hover",
};

const SIZES: Record<ButtonSize, string> = {
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-sm",
};

export function getButtonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: ButtonStyleOptions = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full",
  );
}
