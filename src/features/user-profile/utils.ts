import {
  EMAIL_MAX,
  JOB_TITLE_MAX,
  NAME_MAX,
} from "@/features/user-profile/constants";
import type {
  DateFormat,
  DeviceSession,
  PersonalInfoErrors,
  PersonalInfoValues,
  TimeFormat,
} from "@/features/user-profile/types";

export const clean = (value: string) => value.trim().replace(/\s+/g, " ");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PERSON_NAME = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]*$/u;

export function validatePersonalInfo(
  values: PersonalInfoValues,
  { twoStepEnabled }: { twoStepEnabled: boolean },
): PersonalInfoErrors {
  const errors: PersonalInfoErrors = {};
  const name = clean(values.name);
  const jobTitle = clean(values.jobTitle);
  const email = clean(values.email);

  if (!name) errors.name = "Enter your full name.";
  else if (name.length < 2 || name.length > NAME_MAX)
    errors.name = `Use 2–${NAME_MAX} characters.`;
  else if (!PERSON_NAME.test(name))
    errors.name = "Use letters, spaces, apostrophes or hyphens only.";

  if (jobTitle.length > JOB_TITLE_MAX)
    errors.jobTitle = `Use ${JOB_TITLE_MAX} characters or fewer.`;

  if (!email && twoStepEnabled) {
    errors.email = "Turn off two-step verification before removing your email.";
  } else if (
    email &&
    (email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email))
  ) {
    errors.email = "Enter a valid email, like name@company.com.";
  }

  return errors;
}

export const maskMobile = (mobile: string) => {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 4) return mobile || "—";
  return `•••• •• ${digits.slice(-4)}`;
};

const FALLBACK_TIME_ZONES = [
  "UTC",
  "Asia/Kolkata",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
];

export const detectTimeZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

export const isValidTimeZone = (zone: string): boolean => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};

const offsetLabel = (zone: string, at: Date): string => {
  try {
    const part = new Intl.DateTimeFormat("en", {
      timeZone: zone,
      timeZoneName: "longOffset",
    })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value;
    return part === "GMT" ? "GMT+00:00" : (part ?? "GMT");
  } catch {
    return "GMT";
  }
};

let zoneCache: { value: string; label: string }[] | null = null;

export const getTimeZoneOptions = () => {
  if (zoneCache) return zoneCache;

  const supported =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : FALLBACK_TIME_ZONES;
  const zones = Array.from(new Set(["UTC", ...supported, detectTimeZone()]));
  const now = new Date();

  zoneCache = zones
    .map((zone) => {
      const offset = offsetLabel(zone, now);
      return {
        value: zone,
        offset,
        label: `(${offset}) ${zone.replace(/_/g, " ")}`,
      };
    })
    .sort(
      (a, b) =>
        a.offset.localeCompare(b.offset, "en", { numeric: true }) ||
        a.value.localeCompare(b.value),
    )
    .map(({ value, label }) => ({ value, label }));

  return zoneCache;
};

export function formatDateTimePreview(
  date: Date,
  {
    dateFormat,
    timeFormat,
    timeZone,
  }: { dateFormat: DateFormat; timeFormat: TimeFormat; timeZone: string },
): string {
  const zone = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: timeFormat === "12h",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const [d, m, y] = [get("day"), get("month"), get("year")];
  const datePart =
    dateFormat === "DD/MM/YYYY"
      ? `${d}/${m}/${y}`
      : dateFormat === "MM/DD/YYYY"
        ? `${m}/${d}/${y}`
        : `${y}-${m}-${d}`;
  const period = get("dayPeriod");
  const timePart = `${get("hour")}:${get("minute")}${period ? ` ${period.toUpperCase()}` : ""}`;

  return `${datePart}, ${timePart}`;
}

export function describeCurrentDevice(): Pick<
  DeviceSession,
  "browser" | "os" | "device"
> {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;

  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";

  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown OS";

  const device = /Mobi|Android|iPhone|iPad/.test(ua) ? "mobile" : "desktop";

  return { browser, os, device };
}

export const formatRelativeTime = (iso: string, now = Date.now()): string => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "Unknown";
  const minutes = Math.round((now - time) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

export const downloadJson = (filename: string, data: unknown) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  });
  document.getElementById(`${id}-heading`)?.focus({ preventScroll: true });
};
