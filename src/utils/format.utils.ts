const countFormat = new Intl.NumberFormat("en-IN");
const currencyFormats = new Map<string, Intl.NumberFormat>();
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatCurrency(
  value: number | null | undefined,
  currency = "INR",
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";

  try {
    let format = currencyFormats.get(currency);
    if (!format) {
      format = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
      currencyFormats.set(currency, format);
    }
    return format.format(value);
  } catch {
    return `${currency} ${countFormat.format(value)}`;
  }
}

export function formatCount(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? countFormat.format(value)
    : "—";
}

export function formatQuantity(
  value: number | null | undefined,
  unit: string,
): string {
  const count = formatCount(value);
  return count === "—" ? count : `${count} ${unit}`.trim();
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export function formatBadgeCount(
  value: number | null | undefined,
): string | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const count = Math.floor(value);
  if (count <= 0) return null;
  return count > 99 ? "99+" : String(count);
}

export function getGreeting(date: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Kolkata",
    }).format(date),
  );

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export const getFirstName = (name: string): string =>
  name.trim().split(/\s+/)[0] ?? "";

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const second = Array.from(words[1] ?? "")[0] ?? "";
  return (first + second).toUpperCase() || "?";
}
