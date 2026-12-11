import type { ActivityItem } from "@/features/dashboard/types";
import { ChevronRightIcon } from "@/assets/icons/icons";
import { cn } from "@/utils/cn";
import type { FC } from "react";

interface NotificationListProps {
  items: ActivityItem[];
  onSelect: (item: ActivityItem) => void;
  emptyMessage?: string;
  compact?: boolean;
}

const NotificationList: FC<NotificationListProps> = ({
  items,
  onSelect,
  emptyMessage = "You're all caught up. No notifications to show.",
  compact = false,
}) => {
  if (items.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-sm text-secondary-text">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`${item.unread ? "Unread: " : ""}${item.title}. ${item.description}. ${item.when}`}
            className={cn(
              "group flex w-full items-center gap-3 text-left text-foreground transition-colors hover-invert focus-visible:-outline-offset-2",
              compact ? "px-4 py-3" : "px-5 py-4",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 self-start rounded-full",
                compact ? "mt-1.5" : "mt-2",
                item.unread ? "bg-notification-dot" : "bg-transparent",
              )}
            />
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  "block text-sm text-foreground",
                  item.unread ? "font-semibold" : "font-medium",
                )}
              >
                {item.title}
              </span>
              <span className="mt-0.5 block wrap-break-word text-xs text-secondary-text">
                {item.description}
              </span>
              <span className="mt-1 block text-xs text-muted-text">
                {item.when}
              </span>
            </span>
            <ChevronRightIcon
              aria-hidden="true"
              className="size-5 shrink-0 text-secondary-text transition-transform group-hover:translate-x-0.5"
            />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default NotificationList;
