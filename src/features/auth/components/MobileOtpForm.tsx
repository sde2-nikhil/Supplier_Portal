import PhoneInput from "@/components/common/PhoneInput";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import AuthHeading from "@/features/auth/components/AuthHeading";
import type { AuthPurpose } from "@/features/auth/types";
import { useRequestOtp } from "@/hooks/useRequestOtp";
import { useState, type FC, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface MobileOtpFormProps {
  purpose: AuthPurpose;
  title: string;
  subtitle: string;
  hint: string;
  footer: ReactNode;
}

const MobileOtpForm: FC<MobileOtpFormProps> = ({
  purpose,
  title,
  subtitle,
  hint,
  footer,
}) => {
  const { t } = useTranslation();
  const {
    mobile,
    setMobile,
    fieldError,
    loading,
    online,
    cooldown,
    inputRef,
    handleBlur,
    handleSubmit,
  } = useRequestOtp(purpose);

  const [autoFocus] = useState(
    () => window.matchMedia?.("(pointer: fine)").matches ?? false,
  );

  const buttonLabel = loading
    ? "Sending OTP…"
    : cooldown > 0
      ? `Try again in ${cooldown}s`
      : t("auth.sendOtp");

  return (
    <div>
      <AuthHeading title={title} subtitle={subtitle} />

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading}
        className="mt-6 space-y-3"
      >
        <PhoneInput
          ref={inputRef}
          value={mobile}
          onChange={setMobile}
          onBlur={handleBlur}
          error={fieldError}
          hint={hint}
          centerMessage
          disabled={loading}
          autoFocus={autoFocus}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
          disabled={!online || cooldown > 0}
        >
          {buttonLabel}
        </Button>
      </form>

      <Divider label="or" className="my-6" />

      <p className="text-center text-sm text-secondary-text">{footer}</p>
    </div>
  );
};

export default MobileOtpForm;
