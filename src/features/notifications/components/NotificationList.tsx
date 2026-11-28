import type { ActivityItem } from "@/features/dashboard/types";
import { ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import type { FC } from "react";
import IconButton from "@/components/ui/IconButton";

interface NotificationListProps {
  items: ActivityItem[];
  onSelect: (item: ActivityItem) => void;
}

const NotificationList: FC<NotificationListProps> = ({ items, onSelect }) => {
  if (items.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-sm text-secondary-text">
        You're all caught up. No notifications to show.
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
            className="flex w-full items-start gap-3 px-4 py-3 text-left text-foreground transition-colors hover-invert focus-visible:-outline-offset-2"
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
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
            <IconButton
              icon={<ChevronRightIcon className="size-5" />}
              onClick={() => onSelect(item)}
              aria-label={`Open ${item.id}`}
            />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default NotificationList;
