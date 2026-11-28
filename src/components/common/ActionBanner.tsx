import { ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import type { ComponentType, FC, SVGProps } from "react";
import { Link, type To } from "react-router-dom";

type ActionBannerAction =
  | { label: string; to: To; onClick?: never }
  | { label: string; onClick: () => void; to?: never };

type ActionBannerTone = "dark" | "warning";

interface ActionBannerProps {
  title: string;
  description?: string;
  action: ActionBannerAction;
  tone?: ActionBannerTone;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  className?: string;
}

const TONES: Record<
  ActionBannerTone,
  {
    container: string;
    description: string;
    action: string;
    dot: string;
  }
> = {
  dark: {
    container: "bg-emphasis text-emphasis-foreground",
    description: "text-emphasis-foreground/85",
    action: "text-emphasis-foreground",
    dot: "bg-emphasis-foreground",
  },
  warning: {
    container:
      "border border-warning-border bg-warning-surface text-warning-foreground",
    description: "text-warning-muted/90",
    action: "text-warning-foreground",
    dot: "bg-warning-icon",
  },
};

const ActionBanner: FC<ActionBannerProps> = ({
  title,
  description,
  action,
  tone = "dark",
  icon: Icon,
  className,
}) => {
  const colors = TONES[tone];
  const actionClassName = cn(
    "inline-flex shrink-0 items-center gap-1 self-center whitespace-nowrap rounded-md text-xs font-semibold hover:underline focus-visible:rounded-sm sm:gap-2 sm:text-sm",
    colors.action,
  );

  const actionContent = (
    <>
      {action.label}
      <ArrowRightIcon className="size-4" />
    </>
  );

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-2 rounded-xl px-3 py-3 sm:items-center sm:gap-4 sm:px-6 sm:py-4",
        colors.container,
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center sm:gap-3">
        {Icon ? (
          <Icon className="mt-0.5 size-4 shrink-0 sm:mt-0 sm:size-5" />
        ) : (
          <span
            aria-hidden="true"
            className={cn("mt-1.5 size-2 shrink-0 sm:mt-0", colors.dot)}
          />
        )}

        <p className="min-w-0 flex-1 text-xs leading-5 sm:text-sm sm:leading-6">
          <strong className="font-semibold">{title}</strong>
          {description && (
            <span className={cn("ml-1 sm:ml-2", colors.description)}>
              {description}
            </span>
          )}
        </p>
      </div>

      {action.to !== undefined ? (
        <Link to={action.to} className={actionClassName}>
          {actionContent}
        </Link>
      ) : (
        <button
          type="button"
          onClick={action.onClick}
          className={actionClassName}
        >
          {actionContent}
        </button>
      )}
    </div>
  );
};

export default ActionBanner;
