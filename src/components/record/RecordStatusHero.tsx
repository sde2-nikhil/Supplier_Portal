import {
  AlertIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  LockIcon,
  SendIcon,
} from "@/components/ui/icons";
import type { RecordIcon, RecordTone } from "@/components/record/types";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

const SURFACES: Record<RecordTone, string> = {
  danger: "border-danger-border bg-danger-surface/60",
  amber: "border-warning-border bg-warning-surface/60",
  warning: "border-caution-border bg-caution-surface/60",
  info: "border-info-border bg-info-surface/60",
  attention: "border-primary bg-hover",
  success: "border-success-border bg-success-surface/70",
  neutral: "border-border bg-hover",
};

const ICONS: Record<RecordTone, RecordIcon> = {
  danger: AlertIcon,
  amber: DocumentIcon,
  warning: ClockIcon,
  info: SendIcon,
  attention: AlertIcon,
  success: CheckCircleIcon,
  neutral: LockIcon,
};

export interface RecordStatusHeroProps {
  tone: RecordTone;
  headline: string;
  description?: ReactNode;
  icon?: RecordIcon;
  children?: ReactNode;
  actions?: ReactNode;
}

const RecordStatusHero: FC<RecordStatusHeroProps> = ({
  tone,
  headline,
  description,
  icon,
  children,
  actions,
}) => {
  const Icon = icon ?? ICONS[tone];

  return (
    <section
      aria-labelledby="record-status-headline"
      className={cn(
        "animate-fade-up rounded-2xl border p-5 transition-colors duration-500 sm:p-6",
        SURFACES[tone],
      )}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-current/10 bg-surface shadow-sm">
            <Icon aria-hidden="true" className="size-5 text-foreground" />
          </span>
          <div className="min-w-0">
            <h2
              id="record-status-headline"
              className="text-lg font-semibold text-foreground"
            >
              {headline}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-secondary-text">{description}</p>
            )}
            {children}
          </div>
        </div>

        {actions && (
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecordStatusHero;
