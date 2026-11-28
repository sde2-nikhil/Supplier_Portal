import PageHeader from "@/components/common/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/common/EmptyState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Panel from "@/components/ui/Panel";
import { BellIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { useNotifications } from "@/hooks/useNotifications";
import { getActivityRoute } from "@/features/dashboard/utils";
import { cn } from "@/utils/cn";
import { useNavigate } from "react-router-dom";
import type { FC } from "react";
import NotificationList from "@/features/notifications/components/NotificationList";

const Notifications: FC = () => {
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();
  const navigate = useNavigate();

  const selectNotification = (item: (typeof notifications)[number]) => {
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

      <Panel className="overflow-hidden">
        {notifications.length === 0 ? (
          <EmptyState
            icon={BellIcon}
            title="No notifications yet"
            description="Updates will appear here when there is activity in your workspace."
          />
        ) : (
          <NotificationList
            items={notifications}
            onSelect={selectNotification}
          />
        )}
      </Panel>
    </div>
  );
};

export default Notifications;
