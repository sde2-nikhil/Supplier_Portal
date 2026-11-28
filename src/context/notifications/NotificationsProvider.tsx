import { STORAGE_KEYS } from "@/constants/storage.keys";
import { NotificationsContext } from "@/context/notifications/notifications-context";
import type { NotificationsProviderProps } from "@/context/notifications/types";
import { notificationsService } from "@/features/notifications/notifications.service";
import { storageService } from "@/services/storage.service";
import { useCallback, useEffect, useMemo, useState, type FC } from "react";

const NotificationsProvider: FC<NotificationsProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState(
    notificationsService.getNotifications,
  );

  const refresh = useCallback(() => {
    setNotifications(notificationsService.getNotifications());
  }, []);

  useEffect(
    () => storageService.subscribe(STORAGE_KEYS.notificationReads, refresh),
    [refresh],
  );

  const markRead = useCallback(
    (id: string) => {
      notificationsService.markRead(id);
      refresh();
    },
    [refresh],
  );

  const markAllRead = useCallback(() => {
    notificationsService.markAllRead();
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount: notifications.filter((item) => item.unread).length,
      markRead,
      markAllRead,
    }),
    [notifications, markRead, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};

export default NotificationsProvider;
