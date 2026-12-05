import { userProfileKey } from "@/constants/storage.keys";
import {
  DATE_FORMATS,
  DEFAULT_NOTIFICATIONS,
  DIGEST_OPTIONS,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TOPICS,
  TIME_FORMATS,
  WEEK_STARTS,
} from "@/features/user-profile/constants";
import type {
  DeviceSession,
  NotificationMatrix,
  UserProfile,
} from "@/features/user-profile/types";
import { detectTimeZone, isValidTimeZone } from "@/features/user-profile/utils";
import { storageService } from "@/services/storage.service";
import { useCallback, useMemo, useSyncExternalStore } from "react";

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 3_600_000).toISOString();

const demoSessions = (): DeviceSession[] => [
  {
    id: "demo-session-mac",
    browser: "Safari",
    os: "macOS",
    device: "desktop",
    location: "Shenzhen, China",
    lastActiveAt: hoursAgo(3),
  },
  {
    id: "demo-session-android",
    browser: "Chrome",
    os: "Android",
    device: "mobile",
    location: "Guangzhou, China",
    lastActiveAt: hoursAgo(26),
  },
];

export const createDefaultProfile = (): UserProfile => ({
  jobTitle: "",
  email: "",
  twoStepEnabled: false,
  loginAlerts: true,
  notifications: structuredClone(DEFAULT_NOTIFICATIONS),
  timeZone: detectTimeZone(),
  dateFormat: "DD/MM/YYYY",
  timeFormat: "24h",
  digest: "instant",
  weekStart: "monday",
  otherSessions: demoSessions(),
  closureRequestedAt: null,
  updatedAt: null,
});

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const pick = <T extends string>(
  value: unknown,
  allowed: readonly { value: T }[],
  fallback: T,
): T => (allowed.some((o) => o.value === value) ? (value as T) : fallback);

const sanitizeNotifications = (value: unknown): NotificationMatrix => {
  const out = structuredClone(DEFAULT_NOTIFICATIONS);
  if (!isRecord(value)) return out;
  for (const topic of NOTIFICATION_TOPICS) {
    const row = value[topic.id];
    if (!isRecord(row)) continue;
    for (const channel of NOTIFICATION_CHANNELS) {
      if (typeof row[channel.id] === "boolean")
        out[topic.id][channel.id] = row[channel.id] as boolean;
    }
    if (topic.lockedInApp) out[topic.id].inApp = true;
  }
  return out;
};

const isDeviceSession = (v: unknown): v is DeviceSession =>
  isRecord(v) &&
  typeof v.id === "string" &&
  typeof v.browser === "string" &&
  typeof v.os === "string" &&
  (v.device === "desktop" || v.device === "mobile") &&
  typeof v.location === "string" &&
  typeof v.lastActiveAt === "string";

export function parseProfile(raw: string | null): UserProfile {
  const defaults = createDefaultProfile();
  if (!raw) return defaults;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return defaults;
  }
  if (!isRecord(data)) return defaults;

  const str = (v: unknown, fallback: string) =>
    typeof v === "string" ? v : fallback;
  const bool = (v: unknown, fallback: boolean) =>
    typeof v === "boolean" ? v : fallback;
  const timeZone = str(data.timeZone, defaults.timeZone);

  return {
    jobTitle: str(data.jobTitle, ""),
    email: str(data.email, ""),
    twoStepEnabled:
      bool(data.twoStepEnabled, false) && Boolean(str(data.email, "")),
    loginAlerts: bool(data.loginAlerts, true),
    notifications: sanitizeNotifications(data.notifications),
    timeZone: isValidTimeZone(timeZone) ? timeZone : defaults.timeZone,
    dateFormat: pick(data.dateFormat, DATE_FORMATS, defaults.dateFormat),
    timeFormat: pick(data.timeFormat, TIME_FORMATS, defaults.timeFormat),
    digest: pick(data.digest, DIGEST_OPTIONS, defaults.digest),
    weekStart: pick(data.weekStart, WEEK_STARTS, defaults.weekStart),
    otherSessions: Array.isArray(data.otherSessions)
      ? data.otherSessions.filter(isDeviceSession)
      : defaults.otherSessions,
    closureRequestedAt:
      typeof data.closureRequestedAt === "string"
        ? data.closureRequestedAt
        : null,
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : null,
  };
}

const noop = () => () => {};

export const useUserProfile = (mobile: string | null) => {
  const key = mobile ? userProfileKey(mobile) : null;

  const subscribe = useCallback(
    (onChange: () => void) =>
      key ? storageService.subscribe(key, onChange) : noop(),
    [key],
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? storageService.getString(key) : null),
    () => null,
  );
  const profile = useMemo(() => parseProfile(raw), [raw]);

  const update = useCallback(
    (patch: Partial<UserProfile>): boolean => {
      if (!key) return false;
      const current = parseProfile(storageService.getString(key));
      return storageService.set<UserProfile>(key, {
        ...current,
        ...patch,
        updatedAt: new Date().toISOString(),
      });
    },
    [key],
  );

  return { profile, update };
};
