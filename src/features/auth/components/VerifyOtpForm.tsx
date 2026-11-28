import OtpInput from "@/components/common/OtpInput";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import TextLink from "@/components/ui/TextLink";
import { OTP_LENGTH } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { formatCountdown, maskMobile } from "@/features/auth/auth.utils";
import AuthHeading from "@/features/auth/components/AuthHeading";
import type { VerifyOtpLocationState } from "@/features/auth/types";
import { useVerifyOtp } from "@/hooks/useVerifyOtp";
import { type FC } from "react";

const BACK = {
  login: { to: ROUTES.login, label: "Back to login", replace: true },
  signup: { to: ROUTES.signup, label: "Back to sign up", replace: true },
} as const;

const VerifyOtpForm: FC<VerifyOtpLocationState> = ({
  mobile,
  redirect,
  purpose,
}) => {
  const {
    code,
    otpRef,
    handleCodeChange,
    submit,
    handleSubmit,
    loading,
    resending,
    locked,
    error,
    online,
    notice,
    resend,
    resendsLeft,
    cooldown,
  } = useVerifyOtp({
    mobile,
    redirect,
    purpose,
  });

  const back = BACK[purpose];
  const inputsDisabled = loading || resending || locked;

  return (
    <div>
      <AuthHeading title="Verify your mobile number" back={back}>
        Enter the {OTP_LENGTH}-digit code sent to{" "}
        <span className="font-medium text-foreground">
          {maskMobile(mobile)}
        </span>
        .
      </AuthHeading>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading}
        className="mt-6 space-y-4"
      >
        {!online && (
          <Alert tone="info">
            You're offline. Reconnect to verify your OTP.
          </Alert>
        )}
        {notice && <Alert tone="info">{notice}</Alert>}
        {error && <Alert>{error}</Alert>}

        <OtpInput
          ref={otpRef}
          label="One-time password"
          value={code}
          onChange={handleCodeChange}
          onComplete={submit}
          error={error}
          disabled={inputsDisabled}
          autoFocus
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
          disabled={!online || locked || resending}
        >
          {loading
            ? "Verifying…"
            : purpose === "signup"
              ? "Verify & create account"
              : "Verify & continue"}
          {!loading && <ArrowRightIcon className="size-4" />}
        </Button>
      </form>

      <div className="mt-8 space-y-3 text-center text-sm text-secondary-text">
        {resendsLeft <= 0 ? (
          <p>
            You've reached the resend limit. Try again later or{" "}
            <TextLink to={ROUTES.login} replace>
              use a different number
            </TextLink>
            .
          </p>
        ) : (
          <p>
            Didn't get the code?{" "}
            {cooldown > 0 ? (
              <span className="font-medium tabular-nums text-foreground">
                Resend in {formatCountdown(cooldown)}
              </span>
            ) : (
              <button
                type="button"
                onClick={resend}
                disabled={!online || loading || resending}
                className="font-semibold text-foreground underline underline-offset-2 hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending ? "Sending…" : "Resend OTP"}
              </button>
            )}
          </p>
        )}

        <p>
          Wrong number?{" "}
          <TextLink to={back.to} replace>
            {purpose === "signup" ? "use a different number" : "Change number"}
          </TextLink>
        </p>
      </div>
    </div>
  );
};

export default VerifyOtpForm;
