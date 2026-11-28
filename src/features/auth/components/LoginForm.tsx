import TextLink from "@/components/ui/TextLink";
import { ROUTES } from "@/constants/routes";
import MobileOtpForm from "@/features/auth/components/MobileOtpForm";
import { type FC } from "react";

const LoginForm: FC = () => {
  return (
    <MobileOtpForm
      purpose="login"
      title="Welcome"
      subtitle="Sign in to your supplier account"
      hint="We'll send a 6-digit OTP to this number."
      footer={
        <>
          Don't have an account?{" "}
          <TextLink to={ROUTES.signup}>Create account</TextLink>
        </>
      }
    />
  );
};

export default LoginForm;
