import SectionCard from "@/features/dashboard/components/SectionCard";
import type { ActivityItem } from "@/features/dashboard/types";
import { getActivityRoute } from "@/features/dashboard/utils";
import { useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface ActivityTimelineProps {
  items: ActivityItem[];
}

const ActivityTimeline: FC<ActivityTimelineProps> = ({ items }) => {
  const { notifications } = useNotifications();
  const readState = new Map(
    notifications.map((notification) => [notification.id, notification.unread]),
  );

  return (
    <SectionCard id="activity" title="Recent activity" meta="Today">
      {items.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-secondary-text">
          No recent activity yet.
        </p>
      ) : (
        <ol className="grid grid-cols-1 gap-x-6 gap-y-6 p-5 @sm:grid-cols-2 sm:p-6 md:ml-8 md:mr-6 md:block md:px-0 md:py-6">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const route = getActivityRoute(item);
            const isUnread = readState.get(item.id) ?? item.unread;

            return (
              <li
                key={item.id}
                className="relative pl-5 md:pb-6 md:pl-6 md:last:pb-0"
              >
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2.75 left-1.25 top-2.75 hidden w-px -translate-x-1/2 bg-border md:block"
                  />
                )}

                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-1.5 z-10 size-2.5 rounded-full border border-foreground",
                    isUnread ? "bg-foreground" : "bg-surface",
                  )}
                />

                {route ? (
                  <Link
                    to={route}
                    className="group block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                  >
                    <p className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm text-secondary-text">
                      {item.description}
                    </p>
                    <p className="mt-1 text-xs text-secondary-text">
                      {item.when}
                    </p>
                  </Link>
                ) : (
                  <>
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-sm text-secondary-text">
                      {item.description}
                    </p>
                    <p className="mt-1 text-xs text-secondary-text">
                      {item.when}
                    </p>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </SectionCard>
  );
};

export default ActivityTimeline;
