import { ROUTES } from "@/constants/routes";
import {
  AuthError,
  authService,
  type AuthErrorCode,
} from "@/features/auth/auth.service";
import { validateMobile } from "@/features/auth/auth.utils";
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

export const useRequestOtp = (purpose: AuthPurpose) => {
  const navigate = useNavigate();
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
    if (submittingRef.current || cooldown > 0 || !online) return;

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
      navigate(ROUTES.verifyOtp, { state });
    } catch (error) {
      if (controller.signal.aborted) return;
      const authError =
        error instanceof AuthError ? error : new AuthError("unknown");
      if (authError.code === "rate_limited")
        startCooldown(authError.retryAfter ?? 30);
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
