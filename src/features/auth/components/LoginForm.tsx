import TextLink from "@/components/ui/TextLink";
import { ROUTES } from "@/constants/routes";
import MobileOtpForm from "@/features/auth/components/MobileOtpForm";
import { type FC } from "react";
import { useTranslation } from "react-i18next";

const LoginForm: FC = () => {
  const { t } = useTranslation();

  return (
    <MobileOtpForm
      purpose="login"
      title={t("auth.welcome")}
      subtitle={t("auth.signInSubtitle")}
      hint={t("auth.otpHint")}
      footer={
        <>
          {t("auth.noAccount")}{" "}
          <TextLink to={ROUTES.signup}> {t("auth.createAccount")} </TextLink>
        </>
      }
    />
  );
};

export default LoginForm;
