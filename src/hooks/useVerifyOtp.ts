import type { OtpInputHandle } from "@/components/common/OtpInput";
import { MAX_RESENDS, RESEND_SECONDS } from "@/constants/auth";
import { AuthError, authService } from "@/features/auth/auth.service";
import { validateOtp } from "@/features/auth/auth.utils";
import type { VerifyOtpLocationState } from "@/features/auth/types";
import { useAuth } from "@/hooks/useAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { getSafeRedirect } from "@/utils/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import { useNavigate } from "react-router-dom";

export const useVerifyOtp = ({
  mobile,
  redirect,
  purpose,
}: VerifyOtpLocationState) => {
  const navigate = useNavigate();
  const online = useOnlineStatus();

  const { login } = useAuth();
  const { remaining: cooldown, start: startCooldown } =
    useCountdown(RESEND_SECONDS);

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [locked, setLocked] = useState(false);

  const otpRef = useRef<OtpInputHandle>(null);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleCodeChange = useCallback((next: string) => {
    setCode(next);
    setError(null);
    setNotice(null);
  }, []);

  const submit = useCallback(
    async (value: string) => {
      if (busyRef.current || locked || !online) return;

      const invalid = validateOtp(value);
      if (invalid) {
        setError(invalid);
        otpRef.current?.focus(value.length);
        return;
      }

      busyRef.current = true;
      setLoading(true);
      setError(null);
      setNotice(null);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const session = await authService.verifyOtp(
          { mobile, otp: value, purpose },
          controller.signal,
        );
        login(session);
        navigate(getSafeRedirect(redirect), { replace: true });
      } catch (err) {
        if (controller.signal.aborted) return;
        const authError =
          err instanceof AuthError ? err : new AuthError("unknown");

        switch (authError.code) {
          case "invalid_otp": {
            setCode("");
            otpRef.current?.focus();
            const left = authError.attemptsLeft;
            setError(
              left !== undefined
                ? `Incorrect OTP. ${left} ${left === 1 ? "attempt" : "attempts"} left.`
                : authError.message,
            );
            break;
          }
          case "too_many_attempts":
            setLocked(true);
            setCode("");
            setError(authError.message);
            break;
          case "otp_expired":
            setCode("");
            otpRef.current?.focus();
            setError(authError.message);
            break;
          case "rate_limited":
            startCooldown(authError.retryAfter ?? RESEND_SECONDS);
            setError(authError.message);
            break;
          default:
            setError(authError.message);
        }
      } finally {
        busyRef.current = false;
        if (abortRef.current === controller) abortRef.current = null;
        setLoading(false);
      }
    },
    [locked, online, mobile, redirect, navigate, startCooldown],
  );

  const resend = useCallback(async () => {
    if (
      busyRef.current ||
      cooldown > 0 ||
      !online ||
      resendCount >= MAX_RESENDS
    )
      return;

    busyRef.current = true;
    setResending(true);
    setError(null);
    setNotice(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await authService.sendOtp({ mobile, purpose }, controller.signal);
      setResendCount((count) => count + 1);
      setLocked(false);
      setCode("");
      setNotice("A new OTP has been sent to your mobile number.");
      startCooldown(RESEND_SECONDS);
      otpRef.current?.focus();
    } catch (err) {
      if (controller.signal.aborted) return;
      const authError =
        err instanceof AuthError ? err : new AuthError("unknown");
      if (authError.code === "rate_limited")
        startCooldown(authError.retryAfter ?? RESEND_SECONDS);
      setError(authError.message);
    } finally {
      busyRef.current = false;
      if (abortRef.current === controller) abortRef.current = null;
      setResending(false);
    }
  }, [cooldown, online, resendCount, mobile, startCooldown]);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit(code);
  };

  return {
    code,
    handleCodeChange,
    submit,
    handleSubmit,
    error,
    notice,
    loading,
    resending,
    locked,
    online,
    cooldown,
    resendsLeft: MAX_RESENDS - resendCount,
    resend,
    otpRef,
  };
};
