import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

export interface RecordSectionCardProps {
  id?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  delay?: number;
}

const RecordSectionCard: FC<RecordSectionCardProps> = ({
  id,
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  delay = 0,
}) => {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-labelledby={id ? `${id}-title` : undefined}
      style={{ animationDelay: `${delay * 60}ms` }}
      className={cn(
        "animate-fade-up scroll-mt-32 rounded-2xl border border-border bg-surface outline-none",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2
            id={id ? `${id}-title` : undefined}
            className="font-semibold text-foreground"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-secondary-text">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
        )}
      </header>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
};

export default RecordSectionCard;
