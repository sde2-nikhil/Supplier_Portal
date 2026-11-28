import { STORAGE_KEYS } from "@/constants/storage.keys";
import type { ActivityItem } from "@/features/dashboard/types";
import { DASHBOARD_MOCK } from "@/mock/dashboard.mock";
import { storageService } from "@/services/storage.service";

const READ_IDS_KEY = STORAGE_KEYS.notificationReads;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export const notificationsService = {
  getNotifications(): ActivityItem[] {
    const readIds = storageService.get<string[]>(
      READ_IDS_KEY,
      [],
      isStringArray,
    );
    const readSet = new Set(readIds);

    return DASHBOARD_MOCK.activity.map((item) => ({
      ...item,
      unread: item.unread && !readSet.has(item.id),
    }));
  },

  markRead(id: string): void {
    const readIds = storageService.get<string[]>(
      READ_IDS_KEY,
      [],
      isStringArray,
    );

    if (!readIds.includes(id)) {
      storageService.set(READ_IDS_KEY, [...readIds, id]);
    }
  },

  markAllRead(): void {
    const readIds = storageService.get<string[]>(
      READ_IDS_KEY,
      [],
      isStringArray,
    );
    const allIds = DASHBOARD_MOCK.activity.map((item) => item.id);
    storageService.set(READ_IDS_KEY, [...new Set([...readIds, ...allIds])]);
  },
};
