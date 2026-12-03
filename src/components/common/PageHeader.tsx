import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

const PageHeader: FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  actions,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
            {eyebrow}
          </p>
        )}
        <h1
          className={cn(
            "wrap-break-word text-3xl font-bold tracking-tight text-foreground sm:text-4xl",
            eyebrow && "mt-3",
          )}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-base text-secondary-text">{description}</p>
        )}
      </div>
      {actions && (
        <div className="w-full shrink-0 sm:w-auto sm:self-start">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
