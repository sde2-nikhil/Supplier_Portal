import { CheckCircleIcon, ClockIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

export interface TimelineItem {
  id?: string;
  title: string;
  description?: string;
  note?: string;
  completed: boolean;
}

interface TimelineProps {
  items: readonly TimelineItem[];
  ariaLabel: string;
  pendingDescription?: string;
  className?: string;
}

const Timeline: FC<TimelineProps> = ({
  items,
  ariaLabel,
  pendingDescription = "Awaiting update",
  className,
}) => {
  return (
    <ol aria-label={ariaLabel} className={className}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const nextCompleted = items[index + 1]?.completed ?? false;

        return (
          <li
            key={item.id ?? item.title}
            className="relative flex gap-3 pb-3 last:pb-0"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-6 bottom-0 left-3 w-px -translate-x-1/2",
                  item.completed && nextCompleted
                    ? "bg-success-border"
                    : "bg-border",
                )}
              />
            )}

            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border",
                item.completed
                  ? "border-success-border bg-success-surface"
                  : "border-border bg-surface",
              )}
            >
              {item.completed ? (
                <CheckCircleIcon
                  aria-hidden="true"
                  className="size-4 text-success-icon"
                />
              ) : (
                <ClockIcon
                  aria-hidden="true"
                  className="size-3 text-secondary-text"
                />
              )}
            </span>

            <div className="min-w-0 pt-0.5">
              <p className="text-sm leading-5 font-medium text-foreground">
                {item.title}
                {item.completed && (
                  <span className="sr-only"> (completed)</span>
                )}
              </p>
              {(item.completed ? item.description : pendingDescription) && (
                <p className="mt-0.5 text-xs wrap-break-word text-secondary-text">
                  {item.completed ? item.description : pendingDescription}
                </p>
              )}
              {item.completed && item.note && (
                <p className="mt-0.5 text-[10px] text-secondary-text">
                  {item.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default Timeline;
