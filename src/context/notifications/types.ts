import type { ActivityItem } from "@/features/dashboard/types";
import type { ReactNode } from "react";

export interface NotificationsContextValue {
  notifications: ActivityItem[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export interface NotificationsProviderProps {
  children: ReactNode;
}
