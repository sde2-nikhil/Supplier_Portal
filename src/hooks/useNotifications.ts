import { NotificationsContext } from "@/context/notifications/notifications-context";
import { useContext } from "react";

export const useNotifications = () => {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider.",
    );
  }

  return context;
};
