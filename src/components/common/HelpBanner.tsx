import { ArrowRightIcon, BookIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { Link, type To } from "react-router-dom";

interface HelpBannerProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  to?: To;
  onAction?: () => void;
  className?: string;
}

const HelpBanner: FC<HelpBannerProps> = ({
  title = "A smoother way to work together",
  description = "Find guides for quotations, shipments and payments.",
  actionLabel = "Explore help centre",
  to = APP_ROUTES.help,
  onAction,
  className,
}) => {
  const actionClassName =
    "inline-flex items-center gap-1.5 pl-10 text-left text-sm font-medium text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 sm:pl-0";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-dashed border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6",
        className,
      )}
    >
      <div className="flex items-center gap-4">
        <BookIcon className="size-6 shrink-0 text-secondary-text" />
        <div className="min-w-0">
          <p className="font-medium text-foreground">{title}</p>
          <p className="mt-0.5 text-sm text-secondary-text">{description}</p>
        </div>
      </div>

      {onAction ? (
        <button type="button" onClick={onAction} className={actionClassName}>
          {actionLabel}
          <ArrowRightIcon className="size-4 shrink-0" />
        </button>
      ) : (
        <Link to={to} className={actionClassName}>
          {actionLabel}
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
      )}
    </div>
  );
};

export default HelpBanner;
