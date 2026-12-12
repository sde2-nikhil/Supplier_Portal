import type { ToastVariant } from "@/context/toast/toast.types";

export const TOAST_MAX_VISIBLE = 4;
export const TOAST_EXIT_MS = 380;
export const TOAST_MIN_DURATION = 3000;
export const TOAST_MAX_DURATION = 12000;
export const TOAST_MS_PER_CHAR = 55;
export const TOAST_SWIPE_THRESHOLD = 64;
export const TOAST_MAX_TIMEOUT = 2_147_483_647;

export const TOAST_DURATIONS: Record<ToastVariant, number> = {
  success: 4000,
  neutral: 4000,
  info: 5000,
  attention: 6000,
  caution: 6000,
  warning: 6000,
  error: 7000,
  danger: 9000,
  loading: Infinity,
};

export const TOAST_ASSERTIVE: ReadonlySet<ToastVariant> = new Set([
  "error",
  "danger",
  "warning",
]);
