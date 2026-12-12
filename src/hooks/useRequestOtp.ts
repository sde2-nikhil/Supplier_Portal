import { ROUTES } from "@/constants/routes";
import { toast } from "@/context/toast/toast.store";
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
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";

const OTP_TOAST_ID = "request-otp";
const NETWORK_TOAST_ID = "network-status";

export const useRequestOtp = (purpose: AuthPurpose) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const online = useOnlineStatus();
  const { remaining: cooldown, start: startCooldown } = useCountdown();

  const [mobile, setMobileState] = useState("");
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => abortRef.current?.abort(), []);

  const fieldError = touched ? validateMobile(mobile) : null;

  const setMobile = useCallback((digits: string) => {
    setMobileState(digits);
    setFormError(null);
    setErrorCode(null);
  }, []);

  const handleBlur = useCallback(() => {
    setMobileState((current) => {
      if (current.length > 0) setTouched(true);
      return current;
    });
  }, []);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    if (!online) {
      toast.warning(t("common.toast.offlineTitle"), {
        id: NETWORK_TOAST_ID,
        description: t("common.toast.offlineDescription"),
        duration: Infinity,
      });
      return;
    }

    if (cooldown > 0) {
      toast.warning("Please wait before requesting another OTP", {
        id: OTP_TOAST_ID,
        description: `You can try again in ${cooldown}s.`,
      });
      return;
    }

    setTouched(true);
    if (validateMobile(mobile)) {
      inputRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setFormError(null);
    setErrorCode(null);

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
      } else {
        toast.error("Couldn't send OTP", {
          id: OTP_TOAST_ID,
          description: authError.message,
        });
      }

      setErrorCode(authError.code);
      setFormError(authError.message);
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
    formError,
    errorCode,
    loading,
    online,
    cooldown,
    inputRef,
    handleBlur,
    handleSubmit,
  };
};
