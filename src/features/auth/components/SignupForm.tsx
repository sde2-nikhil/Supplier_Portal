import TextLink from "@/components/ui/TextLink";
import { ROUTES } from "@/constants/routes";
import MobileOtpForm from "@/features/auth/components/MobileOtpForm";
import { type FC } from "react";

const SignupForm: FC = () => {
  return (
    <MobileOtpForm
      purpose="signup"
      title="Create your account"
      subtitle="Join our supplier community"
      hint="We'll send a 6-digit OTP to verify this number."
      footer={
        <>
          Already have an account?{" "}
          <TextLink to={ROUTES.login}>Sign in</TextLink>
        </>
      }
    />
  );
};

export default SignupForm;
