import { ROUTES } from "@/constants/routes";
import { isVerifyOtpState } from "@/features/auth/auth.utils";
import VerifyOtpForm from "@/features/auth/components/VerifyOtpForm";
import { type FC } from "react";
import { Navigate, useLocation } from "react-router-dom";

const VerifyOtp: FC = () => {
  const { state } = useLocation();

  if (!isVerifyOtpState(state)) return <Navigate to={ROUTES.login} replace />;

  return (
    <>
      <title>Verify OTP · Supplier Portal</title>
      <VerifyOtpForm
        key={state.mobile}
        mobile={state.mobile}
        purpose={state.purpose}
        redirect={state.redirect}
      />
    </>
  );
};

export default VerifyOtp;
