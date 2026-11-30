import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

const TONES = {
  neutral: "border-foreground bg-surface text-foreground",
  attention: "border-primary inverted",
  warning: "border-caution-border bg-caution-surface text-caution-foreground",
  info: "border-info-border bg-info-surface text-info-foreground",
  success: "border-success-border bg-success-surface text-success-foreground",
  danger: "border-danger-border bg-danger-surface text-danger-foreground",
  amber: "border-warning-border bg-warning-surface text-warning-muted",
} as const;

interface BadgeProps {
  tone?: keyof typeof TONES;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

const Badge: FC<BadgeProps> = ({
  tone = "neutral",
  dot,
  className,
  children,
}) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {dot && (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
};

export default Badge;
