import { ROUTES } from "@/constants/routes";
import { toast } from "@/context/toast/toast.store";
import type { ToastAction } from "@/context/toast/toast.types";
import {
  AuthError,
  authService,
  type AuthErrorCode,
} from "@/features/auth/auth.service";
import { maskMobile, validateMobile } from "@/features/auth/auth.utils";
import type {
  AuthPurpose,
  VerifyOtpLocationState,
} from "@/features/auth/types";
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
import { useNavigate, useSearchParams } from "react-router-dom";

const OTP_TOAST_ID = "request-otp";

export const useRequestOtp = (purpose: AuthPurpose) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const online = useOnlineStatus();
  const { remaining: cooldown, start: startCooldown } = useCountdown();

  const [mobile, setMobileState] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => abortRef.current?.abort(), []);

  const fieldError = touched ? validateMobile(mobile) : null;

  const setMobile = useCallback((digits: string) => {
    setMobileState(digits);
    toast.dismiss(OTP_TOAST_ID);
  }, []);

  const handleBlur = useCallback(() => {
    setMobileState((current) => {
      if (current.length > 0) setTouched(true);
      return current;
    });
  }, []);

  const errorAction = (code: AuthErrorCode): ToastAction | undefined => {
    if (code === "account_exists") {
      return {
        label: "Sign in instead",
        onClick: () => navigate(ROUTES.login),
      };
    }
    if (code === "account_not_found") {
      return {
        label: "Create an account",
        onClick: () => navigate(ROUTES.signup),
      };
    }
    return undefined;
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingRef.current || cooldown > 0 || !online) return;

    setTouched(true);
    if (validateMobile(mobile)) {
      inputRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    toast.dismiss(OTP_TOAST_ID);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await authService.sendOtp({ mobile, purpose }, controller.signal);
      const state: VerifyOtpLocationState = {
        mobile,
        purpose,
        redirect: getSafeRedirect(searchParams.get("redirect")),
      };

      toast.success("OTP sent", {
        id: OTP_TOAST_ID,
        description: `We sent a 6-digit code to ${maskMobile(mobile)}.`,
      });

      navigate(ROUTES.verifyOtp, { state });
    } catch (error) {
      if (controller.signal.aborted) return;
      const authError =
        error instanceof AuthError ? error : new AuthError("unknown");
      if (authError.code === "rate_limited") {
        const wait = authError.retryAfter ?? 30;
        startCooldown(wait);

        toast.warning("Too many OTP requests", {
          id: OTP_TOAST_ID,
          description: `Please wait ${wait}s before trying again.`,
        });

        return;
      }

      const action = errorAction(authError.code);
      toast.error("Couldn't send OTP", {
        id: OTP_TOAST_ID,
        description: authError.message,
        action,
        duration: action ? Infinity : undefined,
      });
    } finally {
      submittingRef.current = false;
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  };

  return {
    mobile,
    setMobile,
    fieldError,
    loading,
    online,
    cooldown,
    inputRef,
    handleBlur,
    handleSubmit,
  };
};
