import {
  NOTIFICATION_FILTERS,
  type NotificationFilter,
} from "@/features/notifications/notification-filters";
import { cn } from "@/utils/cn";
import { useRef, type FC, type KeyboardEvent } from "react";

interface NotificationTabsProps {
  value: NotificationFilter;
  counts: Record<NotificationFilter, number>;
  onChange: (value: NotificationFilter) => void;
  size?: "sm" | "md";
  className?: string;
}

const NotificationTabs: FC<NotificationTabsProps> = ({
  value,
  counts,
  onChange,
  size = "md",
  className,
}) => {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = NOTIFICATION_FILTERS.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = last;
    if (next === null) return;

    event.preventDefault();
    onChange(NOTIFICATION_FILTERS[next].value);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Filter notifications"
      className={cn(
        "inline-flex gap-1 rounded-xl border border-border bg-hover p-1",
        className,
      )}
    >
      {NOTIFICATION_FILTERS.map((tab, index) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg font-medium transition-[background-color,color,box-shadow] duration-200",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
              selected
                ? "bg-surface text-foreground shadow-sm"
                : "text-secondary-text hover:text-foreground",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "min-w-5 rounded-full px-1.5 text-center text-[10px] font-semibold leading-4",
                selected
                  ? "bg-foreground text-surface"
                  : "bg-border text-secondary-text",
              )}
            >
              {counts[tab.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default NotificationTabs;
