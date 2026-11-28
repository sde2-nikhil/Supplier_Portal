import {
  DIGIT_BLOCK_STARTS,
  MOBILE_LENGTH,
  OTP_LENGTH,
  VALID_MOBILE,
} from "@/constants/auth";
import type {
  AuthPurpose,
  AuthSession,
  VerifyOtpLocationState,
} from "@/features/auth/types";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const isString = (v: unknown): v is string => typeof v === "string";

export function isAuthSession(value: unknown): value is AuthSession {
  if (!isRecord(value) || !isRecord(value.user) || !isRecord(value.supplier))
    return false;
  return (
    isString(value.user.name) &&
    isString(value.user.mobile) &&
    isString(value.user.roleLabel) &&
    isString(value.supplier.name) &&
    isString(value.supplier.country) &&
    typeof value.supplier.verified === "boolean" &&
    isString(value.buyingCompany) &&
    typeof value.expiresAt === "number" &&
    Number.isFinite(value.expiresAt)
  );
}

export function normalizeOtp(input: string, max: number = OTP_LENGTH): string {
  return Array.from(input, toAsciiDigit).join("").slice(0, max);
}

export function validateOtp(code: string): string | null {
  if (code.length === 0) return `Enter the ${OTP_LENGTH}-digit OTP.`;
  if (code.length < OTP_LENGTH) return `OTP must be ${OTP_LENGTH} digits.`;
  return null;
}

export const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const isPurpose = (value: unknown): value is AuthPurpose =>
  value === "login" || value === "signup";

export function isVerifyOtpState(
  value: unknown,
): value is VerifyOtpLocationState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.mobile === "string" &&
    /^[6-9]\d{9}$/.test(v.mobile) &&
    isPurpose(v.purpose) &&
    typeof v.redirect === "string"
  );
}

export function toAsciiDigit(char: string): string {
  const code = char.codePointAt(0) ?? 0;
  if (code >= 0x30 && code <= 0x39) return char;
  const start = DIGIT_BLOCK_STARTS.find((s) => code >= s && code <= s + 9);
  return start === undefined ? "" : String(code - start);
}

export function normalizeMobile(input: string): string {
  const digits = Array.from(input, toAsciiDigit)
    .join("")
    .replace(/^0{0,2}91(?=\d{10}$)/, "")
    .replace(/^0(?=\d{10}$)/, "");
  return digits.slice(0, MOBILE_LENGTH);
}

export function validateMobile(digits: string): string | null {
  if (digits.length === 0) return "Enter your mobile number.";
  if (digits.length < MOBILE_LENGTH)
    return `Mobile number must be ${MOBILE_LENGTH} digits.`;
  if (!VALID_MOBILE.test(digits))
    return "Enter a valid mobile number starting with 6, 7, 8 or 9.";
  return null;
}

export const toE164 = (digits: string): string => `+91${digits}`;

export function maskMobile(digits: string): string {
  return digits.length === MOBILE_LENGTH
    ? `+91 ${digits.slice(0, 2)}•••••${digits.slice(-3)}`
    : "your mobile number";
}
