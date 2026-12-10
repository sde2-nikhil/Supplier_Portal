import { APP_ROUTES, ROUTES } from "@/constants/routes";
import { isVerifyOtpState } from "@/features/auth/auth.utils";
import type { BrandAccessDeniedState } from "@/features/brands/types";
import { useAuth } from "@/hooks/useAuth";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { clearUserLogout, isUserLogout } from "@/utils/logoutIntent.utils";
import { getSafeRedirect } from "@/utils/navigation";
import { toAppHelpPath } from "@/utils/routes";
import { useEffect, type ReactNode } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
  useSearchParams,
} from "react-router-dom";

type GuardProps = { children?: ReactNode };

export const ProtectedRoute = ({ children }: GuardProps) => {
  const { session } = useAuth();
  const { pathname, search } = useLocation();

  // if (isLoading) return <PageLoader />;
  if (!session) {
    if (isUserLogout()) return <Navigate to={ROUTES.root} replace />;

    const target = pathname + search;
    const query =
      target === ROUTES.app ? "" : `?redirect=${encodeURIComponent(target)}`;
    return <Navigate to={`${ROUTES.login}${query}`} replace />;
  }

  return <>{children ?? <Outlet />}</>;
};

export const BrandAccessRoute = () => {
  const { hasAccess, supplierKey } = useBrandAccess();

  if (!hasAccess) {
    return (
      <Navigate
        to={`${APP_ROUTES.settings}?tab=categories`}
        replace
        state={{ brandAccessDenied: true } satisfies BrandAccessDeniedState}
      />
    );
  }

  return <Outlet key={supplierKey} />;
};

export const GuestRoute = ({ children }: GuardProps) => {
  const { session } = useAuth();
  const { state } = useLocation();
  const [params] = useSearchParams();

  useEffect(() => {
    if (!session) {
      clearUserLogout();
    }
  }, [session]);

  // if (isLoading) return <PageLoader />;
  if (session) {
    const fromState = isVerifyOtpState(state) ? state.redirect : null;
    return (
      <Navigate
        to={getSafeRedirect(fromState ?? params.get("redirect"))}
        replace
      />
    );
  }

  return <>{children ?? <Outlet />}</>;
};

export const PublicHelpRoute = () => {
  const { session } = useAuth();
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (!session) clearUserLogout();
  }, [session]);

  if (session) {
    return (
      <Navigate to={`${toAppHelpPath(pathname)}${search}${hash}`} replace />
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 lg:py-12 desk:px-10">
      <Outlet />
    </div>
  );
};
