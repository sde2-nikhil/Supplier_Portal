import { ROUTES } from "@/constants/routes";

const AUTH_PATHS: readonly string[] = [
  ROUTES.login,
  ROUTES.verifyOtp,
  ROUTES.signup,
];

const SAFE_PATH = /^\/(?![/\\])[^\s\\]*$/;

export function getSafeRedirect(
  raw: string | null | undefined,
  fallback: string = ROUTES.app,
): string {
  if (!raw) return fallback;
  const value = raw.trim();
  if (!SAFE_PATH.test(value)) return fallback;
  const path = (value.split(/[?#]/)[0] ?? "").toLowerCase();
  return AUTH_PATHS.includes(path) ? fallback : value;
}
