import { ROUTES } from "@/constants/routes";
import { isVerifyOtpState } from "@/features/auth/auth.utils";
import { useAuth } from "@/hooks/useAuth";
import { getSafeRedirect } from "@/utils/navigation";
import type { ReactNode } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";

export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { session } = useAuth();
  const { pathname, search } = useLocation();

  if (!session) {
    const target = pathname + search;
    const query =
      target === ROUTES.app ? "" : `?redirect=${encodeURIComponent(target)}`;
    return <Navigate to={`${ROUTES.login}${query}`} replace />;
  }

  return children;
};

export const GuestRoute = ({ children }: { children: ReactNode }) => {
  const { session } = useAuth();
  const { state } = useLocation();
  const [params] = useSearchParams();

  if (session) {
    const fromState = isVerifyOtpState(state) ? state.redirect : null;
    return (
      <Navigate
        to={getSafeRedirect(fromState ?? params.get("redirect"))}
        replace
      />
    );
  }

  return children;
};
