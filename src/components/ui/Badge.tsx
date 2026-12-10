import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

const DOT_TONES: Record<keyof typeof TONES, string> = {
  neutral: "bg-muted-text",
  attention: "bg-attention-dot",
  warning: "bg-caution-foreground",
  info: "bg-info-foreground",
  success: "bg-success-icon",
  danger: "bg-danger",
  amber: "bg-warning-icon",
};

const TONES = {
  neutral: "border-border bg-surface text-foreground",
  attention:
    "border-attention-border bg-attention-surface text-attention-foreground",
  warning: "border-caution-border bg-caution-surface text-caution-foreground",
  info: "border-info-border bg-info-surface text-info-foreground",
  success: "border-success-border bg-success-surface text-success-foreground",
  danger: "border-danger-border bg-danger-surface text-danger-foreground",
  amber: "border-warning-border bg-warning-surface text-warning-foreground",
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
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", DOT_TONES[tone])}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;
