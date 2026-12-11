import type { StatusTab } from "@/components/common/StatusTabs";
import type { ActivityItem } from "@/features/dashboard/types";

export type NotificationFilter = "all" | "unread" | "read";

export const NOTIFICATION_FILTERS: readonly {
  value: NotificationFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

export const isNotificationFilter = (
  value: unknown,
): value is NotificationFilter =>
  value === "all" || value === "unread" || value === "read";

export const filterNotifications = (
  items: ActivityItem[],
  filter: NotificationFilter,
): ActivityItem[] => {
  if (filter === "unread") return items.filter((item) => item.unread);
  if (filter === "read") return items.filter((item) => !item.unread);
  return items;
};

export const countNotifications = (
  items: ActivityItem[],
): Record<NotificationFilter, number> => {
  const unread = items.filter((item) => item.unread).length;
  return { all: items.length, unread, read: items.length - unread };
};

export const getNotificationTabs = (
  counts: Record<NotificationFilter, number>,
): StatusTab<NotificationFilter>[] =>
  NOTIFICATION_FILTERS.map((tab) => ({ ...tab, count: counts[tab.value] }));

export const EMPTY_MESSAGES: Record<NotificationFilter, string> = {
  all: "No notifications yet. Updates will appear here.",
  unread: "You're all caught up. No unread notifications.",
  read: "No read notifications yet.",
};

export const getNotificationsPath = (
  basePath: string,
  filter: NotificationFilter,
): string => (filter === "all" ? basePath : `${basePath}?tab=${filter}`);
