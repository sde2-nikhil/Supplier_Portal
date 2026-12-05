import type { ComponentType, SVGProps } from "react";

export type ProfileSectionId =
  | "personal"
  | "security"
  | "notifications"
  | "regional"
  | "business-access"
  | "sessions"
  | "preferences"
  | "account";

export interface ProfileSectionMeta {
  id: ProfileSectionId;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export type NotificationChannel = "inApp" | "email" | "sms";

export type NotificationTopic =
  "rfqs" | "orders" | "shipments" | "finance" | "support" | "product";

export type NotificationMatrix = Record<
  NotificationTopic,
  Record<NotificationChannel, boolean>
>;

export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
export type TimeFormat = "12h" | "24h";
export type DigestFrequency = "instant" | "daily" | "weekly";
export type WeekStart = "monday" | "sunday";

export interface DeviceSession {
  id: string;
  browser: string;
  os: string;
  device: "desktop" | "mobile";
  location: string;
  lastActiveAt: string;
}

export interface UserProfile {
  jobTitle: string;
  email: string;
  twoStepEnabled: boolean;
  loginAlerts: boolean;
  notifications: NotificationMatrix;
  timeZone: string;
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  digest: DigestFrequency;
  weekStart: WeekStart;
  otherSessions: DeviceSession[];
  closureRequestedAt: string | null;
  updatedAt: string | null;
}

export interface PersonalInfoValues {
  name: string;
  jobTitle: string;
  email: string;
}

export type PersonalInfoErrors = Partial<
  Record<keyof PersonalInfoValues, string>
>;
