import {
  BellIcon,
  BuildingIcon,
  GlobeIcon,
  LockIcon,
  MonitorIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
} from "@/components/ui/icons";
import type {
  DateFormat,
  DigestFrequency,
  NotificationChannel,
  NotificationMatrix,
  NotificationTopic,
  ProfileSectionMeta,
  TimeFormat,
  WeekStart,
} from "@/features/user-profile/types";

export const PROFILE_SECTIONS: readonly ProfileSectionMeta[] = [
  { id: "personal", label: "Personal information", icon: UserIcon },
  { id: "security", label: "Login & security", icon: LockIcon },
  { id: "notifications", label: "Notification preferences", icon: BellIcon },
  { id: "regional", label: "Language & region", icon: GlobeIcon },
  { id: "business-access", label: "Business access", icon: BuildingIcon },
  { id: "sessions", label: "Active sessions", icon: MonitorIcon },
  { id: "preferences", label: "Account preferences", icon: SettingsIcon },
  { id: "account", label: "Account management", icon: ShieldIcon },
];

export const NAME_MAX = 100;
export const JOB_TITLE_MAX = 80;
export const EMAIL_MAX = 254;

export const NOTIFICATION_TOPICS: readonly {
  id: NotificationTopic;
  label: string;
  description: string;
  lockedInApp?: boolean;
}[] = [
  {
    id: "rfqs",
    label: "RFQs & quotations",
    description: "New enquiries, deadlines and quote decisions.",
  },
  {
    id: "orders",
    label: "Purchase orders",
    description: "New orders, changes and cancellations.",
    lockedInApp: true,
  },
  {
    id: "shipments",
    label: "Shipments",
    description: "Dispatch reminders and delivery updates.",
  },
  {
    id: "finance",
    label: "Invoices & payments",
    description: "Invoice status, remittances and returns.",
    lockedInApp: true,
  },
  {
    id: "support",
    label: "Support tickets",
    description: "Replies from ARB on your tickets.",
  },
  {
    id: "product",
    label: "Product news",
    description: "New portal features and tips.",
  },
];

export const NOTIFICATION_CHANNELS: readonly {
  id: NotificationChannel;
  label: string;
}[] = [
  { id: "inApp", label: "In-app" },
  { id: "email", label: "Email" },
  { id: "sms", label: "SMS" },
];

export const DEFAULT_NOTIFICATIONS: NotificationMatrix = {
  rfqs: { inApp: true, email: true, sms: false },
  orders: { inApp: true, email: true, sms: true },
  shipments: { inApp: true, email: false, sms: false },
  finance: { inApp: true, email: true, sms: false },
  support: { inApp: true, email: true, sms: false },
  product: { inApp: true, email: false, sms: false },
};

export const DATE_FORMATS: readonly { value: DateFormat; label: string }[] = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
];

export const TIME_FORMATS: readonly { value: TimeFormat; label: string }[] = [
  { value: "24h", label: "24-hour" },
  { value: "12h", label: "12-hour" },
];

export const DIGEST_OPTIONS: readonly {
  value: DigestFrequency;
  label: string;
  description: string;
}[] = [
  { value: "instant", label: "Instant", description: "Email as it happens" },
  { value: "daily", label: "Daily", description: "One summary each morning" },
  { value: "weekly", label: "Weekly", description: "Every Monday" },
];

export const WEEK_STARTS: readonly { value: WeekStart; label: string }[] = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
];

export const CLOSE_CONFIRM_WORD = "CLOSE";

export const SECTION_BY_ID = Object.fromEntries(
  PROFILE_SECTIONS.map((section) => [section.id, section]),
) as Record<ProfileSectionMeta["id"], ProfileSectionMeta>;
