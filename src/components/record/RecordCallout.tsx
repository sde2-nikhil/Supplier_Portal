import {
  AlertIcon,
  ChatIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@/assets/icons/icons";
import type { RecordIcon } from "@/components/record/types";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

type CalloutTone = "danger" | "info" | "success" | "warning" | "neutral";

const SURFACES: Record<CalloutTone, string> = {
  danger: "border-danger-border bg-danger-surface/50",
  info: "border-info-border bg-info-surface/50",
  success: "border-success-border bg-success-surface/60",
  warning: "border-caution-border bg-caution-surface/60",
  neutral: "border-border bg-hover",
};

const ICONS: Record<CalloutTone, RecordIcon> = {
  danger: AlertIcon,
  info: ChatIcon,
  success: CheckCircleIcon,
  warning: ClockIcon,
  neutral: ChatIcon,
};

interface RecordCalloutProps {
  tone?: CalloutTone;
  title: string;
  meta?: ReactNode;
  icon?: RecordIcon;
  children?: ReactNode;
  className?: string;
}

const RecordCallout: FC<RecordCalloutProps> = ({
  tone = "neutral",
  title,
  meta,
  icon,
  children,
  className,
}) => {
  const Icon = icon ?? ICONS[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "animate-fade-up flex gap-3 rounded-xl border p-4",
        SURFACES[tone],
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-foreground"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {meta && <p className="mt-0.5 text-xs text-secondary-text">{meta}</p>}
        {children && (
          <div className="mt-2 wrap-break-word text-sm text-foreground">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordCallout;
