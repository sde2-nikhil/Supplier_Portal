import { ROUTES } from "@/constants/routes";

const normalize = (p: string) =>
  (p.length > 1 ? p.replace(/\/+$/, "") : p).toLowerCase();

const AUTH_PATHS = new Set(
  [ROUTES.login, ROUTES.verifyOtp, ROUTES.signup].map(normalize),
);

const SAFE_PATH = /^\/(?![/\\])[^\s\\\u0000-\u001f]*$/;

export function getSafeRedirect(
  raw: string | null | undefined,
  fallback: string = ROUTES.app,
): string {
  if (!raw) return fallback;
  const value = raw.trim();
  if (!SAFE_PATH.test(value)) return fallback;
  const path = value.split(/[?#]/)[0] ?? "";
  return AUTH_PATHS.has(normalize(path)) ? fallback : value;
}
