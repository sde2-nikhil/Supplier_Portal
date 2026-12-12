import {
  toE164,
  validateMobile,
  validateOtp,
} from "@/features/auth/auth.utils";
import type {
  AuthSession,
  SendOtpPayload,
  VerifyOtpPayload,
} from "@/features/auth/types";
import { sanitizePayload } from "@/utils/sanitize.utils";

export type AuthErrorCode =
  | "invalid_mobile"
  | "invalid_otp"
  | "otp_expired"
  | "too_many_attempts"
  | "account_exists"
  | "account_not_found"
  | "rate_limited"
  | "network"
  | "timeout"
  | "server"
  | "unknown";

const MESSAGES: Record<AuthErrorCode, string> = {
  invalid_mobile: "Enter a valid 10-digit mobile number.",
  invalid_otp: "That OTP isn’t correct. Please check and try again.",
  otp_expired: "This OTP has expired. Request a new one.",
  too_many_attempts:
    "Too many incorrect attempts. Request a new OTP to continue.",
  rate_limited: "Too many attempts. Please wait before trying again.",
  network: "Couldn’t reach the server. Check your connection and try again.",
  timeout: "The request took too long. Please try again.",
  server: "Something went wrong on our side. Please try again in a moment.",
  unknown: "Something went wrong. Please try again.",
  account_exists: "An account already exists for this number.",
  account_not_found: "We couldn’t find an account for this number.",
};

interface AuthErrorOptions {
  message?: string;
  retryAfter?: number;
  attemptsLeft?: number;
}

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly retryAfter?: number;
  readonly attemptsLeft?: number;

  constructor(code: AuthErrorCode, options: AuthErrorOptions = {}) {
    super(options.message ?? MESSAGES[code]);
    this.name = "AuthError";
    this.code = code;
    this.retryAfter = options.retryAfter;
    this.attemptsLeft = options.attemptsLeft;
  }
}

const REQUEST_TIMEOUT_MS = 15_000;
const API_URL: string = String(import.meta.env.VITE_API_URL ?? "").replace(
  /\/+$/,
  "",
);
const MOCK_FLAG = String(import.meta.env.VITE_MOCK_AUTH ?? "")
  .trim()
  .toLowerCase();
const USE_MOCK =
  MOCK_FLAG === "true" ||
  (MOCK_FLAG !== "false" && import.meta.env.DEV && API_URL === "");
const SESSION_HOURS = 12;

if (import.meta.env.DEV) {
  console.info(
    `[auth] ${USE_MOCK ? "Using MOCK auth (OTP: 123456)" : `Using real API: ${API_URL || "(same origin)"}`}`,
  );
}

const str = (v: unknown, fallback: string) =>
  typeof v === "string" && v.trim() ? v.trim() : fallback;
const rec = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};

function toSession(data: Record<string, unknown>, mobile: string): AuthSession {
  const user = rec(data.user);
  const supplier = rec(data.supplier);
  return {
    user: {
      name: str(user.name, "Supplier"),
      mobile,
      roleLabel: str(user.role, "Supplier user"),
    },
    supplier: {
      name: str(supplier.name, "Your business"),
      country: str(supplier.country, ""),
      verified: supplier.verified === true,
    },
    buyingCompany: str(data.buyingCompany, "ARB Accessories Pvt Ltd"),
    expiresAt: Date.now() + SESSION_HOURS * 3_600_000,
  };
}

const MOCK_PROFILE = {
  user: { name: "Lin", role: "Supplier administrator" },
  supplier: { name: "Shenzhen Nova Energy", country: "China", verified: true },
};

const MOCK_NEW_PROFILE = {
  user: { name: "Supplier", role: "Supplier administrator" },
  supplier: { name: "Your business", country: "", verified: false },
};

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const data: unknown = await response.json();
    return typeof data === "object" && data !== null
      ? (data as Record<string, unknown>)
      : {};
  } catch {
    return {}; // empty or non-JSON error body
  }
}

/** `badRequest` is the error a 400/422 means for this endpoint. */

async function post(
  path: string,
  body: unknown,
  badRequest: "invalid_mobile" | "invalid_otp",
  signal?: AbortSignal,
): Promise<Record<string, unknown>> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sanitizePayload(body)),
      signal: combined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof DOMException && error.name === "TimeoutError")
      throw new AuthError("timeout");
    throw new AuthError("network");
  }

  if (response.ok) return readJson(response); // <-- was `return;`

  const data = await readJson(response);
  const status = response.status;

  if (
    status === 400 ||
    status === 422 ||
    (status === 401 && badRequest === "invalid_otp")
  ) {
    const attemptsLeft =
      typeof data.attemptsLeft === "number" ? data.attemptsLeft : undefined;
    if (badRequest === "invalid_otp" && attemptsLeft === 0)
      throw new AuthError("too_many_attempts");
    throw new AuthError(badRequest, { attemptsLeft });
  }
  if (status === 410) throw new AuthError("otp_expired");
  if (status === 423) throw new AuthError("too_many_attempts");
  if (status === 429) {
    const seconds = Number(response.headers.get("Retry-After"));
    throw new AuthError("rate_limited", {
      retryAfter: seconds > 0 ? seconds : undefined,
    });
  }
  if (status === 409) throw new AuthError("account_exists");
  if (status === 404 && data.code === "account_not_found")
    throw new AuthError("account_not_found");
  if (status === 404) {
    throw new AuthError("server", {
      message: import.meta.env.DEV
        ? "Auth API not found. Set VITE_API_URL, or remove VITE_MOCK_AUTH=false to use the mock."
        : undefined, // production users get the normal server-error message
    });
  }
  if (status >= 500) throw new AuthError("server");
  throw new AuthError("unknown");
}

/* ---------- Dev-only mock (VITE_MOCK_AUTH=true) ---------- */
let mockAttemptsLeft = 5;

function mockRequest<T>(run: () => T, signal?: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const id = window.setTimeout(() => {
      try {
        resolve(run());
      } catch (error) {
        reject(error);
      }
    }, 800);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(id);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

export const authService = {
  async sendOtp(
    { mobile, purpose }: SendOtpPayload,
    signal?: AbortSignal,
  ): Promise<void> {
    if (validateMobile(mobile)) throw new AuthError("invalid_mobile");
    if (USE_MOCK) {
      return mockRequest(() => {
        if (mobile.endsWith("0000"))
          throw new AuthError("rate_limited", { retryAfter: 30 });
        if (mobile.endsWith("1111")) throw new AuthError("server");
        if (purpose === "signup" && mobile.endsWith("2222"))
          throw new AuthError("account_exists");
        if (purpose === "login" && mobile.endsWith("3333"))
          throw new AuthError("account_not_found");
        mockAttemptsLeft = 5;
      }, signal);
    }
    await post(
      "/auth/otp/send",
      { mobile: toE164(mobile), purpose },
      "invalid_mobile",
      signal,
    );
  },

  /** Mock: 123456 signs in, 000000 is expired, anything else is a wrong attempt (5 allowed). */
  async verifyOtp(
    { mobile, otp, purpose }: VerifyOtpPayload,
    signal?: AbortSignal,
  ): Promise<AuthSession> {
    if (validateMobile(mobile)) throw new AuthError("invalid_mobile");
    if (validateOtp(otp)) throw new AuthError("invalid_otp");

    if (USE_MOCK) {
      return mockRequest(() => {
        if (otp === "123456") {
          mockAttemptsLeft = 5;
          return toSession(
            purpose === "signup" ? MOCK_NEW_PROFILE : MOCK_PROFILE,
            mobile,
          );
        }
        if (otp === "000000") throw new AuthError("otp_expired");
        mockAttemptsLeft -= 1;
        if (mockAttemptsLeft <= 0) throw new AuthError("too_many_attempts");
        throw new AuthError("invalid_otp", { attemptsLeft: mockAttemptsLeft });
      }, signal);
    }

    const data = await post(
      "/auth/otp/verify",
      { mobile: toE164(mobile), otp, purpose },
      "invalid_otp",
      signal,
    );
    return toSession(data, mobile);
  },
};
