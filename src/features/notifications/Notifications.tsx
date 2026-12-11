import PageHeader from "@/components/common/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/common/EmptyState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Panel from "@/components/ui/Panel";
import { BellIcon } from "@/assets/icons/icons";
import { APP_ROUTES } from "@/constants/routes";
import { useNotifications } from "@/hooks/useNotifications";
import { getActivityRoute } from "@/features/dashboard/utils";
import type { ActivityItem } from "@/features/dashboard/types";
import { cn } from "@/utils/cn";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import NotificationList from "@/features/notifications/components/NotificationList";
import NotificationTabs from "@/features/notifications/components/NotificationTabs";
import {
  countNotifications,
  EMPTY_MESSAGES,
  filterNotifications,
  isNotificationFilter,
  type NotificationFilter,
} from "@/features/notifications/notification-filters";

const Notifications: FC = () => {
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const filter: NotificationFilter = isNotificationFilter(tabParam)
    ? tabParam
    : "all";

  const counts = useMemo(
    () => countNotifications(notifications),
    [notifications],
  );
  const filtered = useMemo(
    () => filterNotifications(notifications, filter),
    [notifications, filter],
  );

  const changeFilter = (next: NotificationFilter) => {
    setSearchParams(next === "all" ? {} : { tab: next }, { replace: true });
  };

  const selectNotification = (item: ActivityItem) => {
    markRead(item.id);
    navigate(getActivityRoute(item) ?? APP_ROUTES.tasks);
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Notifications · Supplier Portal</title>

      <PageHeader
        eyebrow="Your workspace"
        title="Notifications"
        description="Updates related to your purchase orders, invoices, shipments, and listings."
        actions={
          <Button
            type="button"
            variant="secondary"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            Mark all as read
          </Button>
        }
      />

      {notifications.length === 0 ? (
        <Panel className="overflow-hidden">
          <EmptyState
            icon={BellIcon}
            title="No notifications yet"
            description="Updates will appear here when there is activity in your workspace."
          />
        </Panel>
      ) : (
        <>
          <NotificationTabs
            value={filter}
            counts={counts}
            onChange={changeFilter}
          />

          <Panel className="overflow-hidden">
            <div role="tabpanel" aria-label={`${filter} notifications`}>
              <NotificationList
                items={filtered}
                emptyMessage={EMPTY_MESSAGES[filter]}
                onSelect={selectNotification}
              />
            </div>
          </Panel>
        </>
      )}
    </div>
  );
};

export default Notifications;
