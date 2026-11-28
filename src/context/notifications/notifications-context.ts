import type { NotificationsContextValue } from "@/context/notifications/types";
import { createContext } from "react";

export const NotificationsContext =
  createContext<NotificationsContextValue | null>(null);
