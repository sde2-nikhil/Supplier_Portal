import Badge from "@/components/ui/Badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { formatBadgeCount } from "@/utils/format.utils";
import { type FC, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface SectionCardProps {
  id: string;
  title: string;
  subtitle?: string;
  count?: number;
  action?: { label: string; to: string };
  meta?: string;
  className?: string;
  children: ReactNode;
}

const SectionCard: FC<SectionCardProps> = ({
  id,
  title,
  subtitle,
  count,
  action,
  meta,
  className,
  children,
}) => {
  const badge = formatBadgeCount(count);

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn(
        "@container min-w-0 rounded-xl border border-border bg-surface",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2
              id={`${id}-title`}
              className="text-lg font-semibold text-foreground"
            >
              {title}
            </h2>
            {badge && (
              <Badge tone="attention" className="shrink-0">
                {badge}
              </Badge>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 text-sm text-secondary-text">{subtitle}</p>
          )}
        </div>

        {meta && (
          <span className="shrink-0 text-xs text-secondary-text">{meta}</span>
        )}

        {action && (
          <Link
            to={action.to}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-foreground hover:underline"
          >
            <span className="max-w-19 text-right leading-snug sm:max-w-none">
              {action.label}
            </span>
            <ArrowRightIcon className="size-4 shrink-0" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
};

export default SectionCard;
