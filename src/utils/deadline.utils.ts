import { isValidIsoDate } from "@/utils/datePicker.utils";

export const IST_OFFSET = "+05:30";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const toIstDateTime = (
  isoDate: string | null | undefined,
  time = "18:00",
): Date | null => {
  if (!isoDate || !isValidIsoDate(isoDate)) return null;
  const date = new Date(`${isoDate}T${time}:00${IST_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const endOfIstDay = (isoDate: string | null | undefined): Date | null =>
  toIstDateTime(isoDate, "23:59");

export const isPast = (date: Date | null, now: number = Date.now()): boolean =>
  date === null || date.getTime() <= now;

export type DeadlineUrgency = "closed" | "critical" | "soon" | "normal";

export const getDeadlineUrgency = (
  date: Date | null,
  now: number,
): DeadlineUrgency => {
  if (isPast(date, now)) return "closed";
  const remaining = date!.getTime() - now;
  if (remaining <= DAY) return "critical";
  if (remaining <= 3 * DAY) return "soon";
  return "normal";
};

export const formatTimeRemaining = (date: Date | null, now: number): string => {
  if (date === null) return "Deadline unavailable";
  const remaining = date.getTime() - now;
  if (remaining <= 0) return "Closed";

  const days = Math.floor(remaining / DAY);
  const hours = Math.floor((remaining % DAY) / HOUR);
  const minutes = Math.max(1, Math.floor((remaining % HOUR) / MINUTE));

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
};

const istDateTime = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export const formatIstDateTime = (
  value: string | Date | null | undefined,
): string => {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : `${istDateTime.format(date)} IST`;
};

export const isoDateFromToday = (
  days: number,
  from: Date = new Date(),
): string => {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export const isoDateTimeFromNow = (offsetMs: number): string =>
  new Date(Date.now() + offsetMs).toISOString();

export const DURATION = { MINUTE, HOUR, DAY } as const;
