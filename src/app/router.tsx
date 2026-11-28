import { GuestRoute, ProtectedRoute } from "@/app/guards";
import type { AuthRouteHandle } from "@/app/types";
import AuthLayout from "@/components/layout/AuthLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LandingLayout from "@/components/layout/LandingLayout";
import { NAV_ITEMS } from "@/constants/navigation";
import { APP_ROUTES, ROUTES } from "@/constants/routes";
import NotFound from "@/features/extra/NotFound";
import RouteError from "@/features/extra/RouteError";
import { lazyRoute } from "@/utils/lazyRoute";
import { createBrowserRouter } from "react-router-dom";

const child = (path: string) => path.slice(ROUTES.app.length + 1);

const IMPLEMENTED = new Set<string>([
  APP_ROUTES.tasks,
  APP_ROUTES.catalogue,
  APP_ROUTES.rfqs,
  APP_ROUTES.purchaseOrders,
  APP_ROUTES.shipments,
  APP_ROUTES.serviceMilestones,
  APP_ROUTES.invoices,
  APP_ROUTES.accountStatement,
  APP_ROUTES.support,
  APP_ROUTES.help,
  APP_ROUTES.settings,
  APP_ROUTES.notifications,
]);

const placeholderRoutes = NAV_ITEMS.filter(
  (item) => !item.end && !IMPLEMENTED.has(item.path),
).map((item) => ({
  path: child(item.path),
  ...lazyRoute(() => import("@/features/placeholder/Placeholder")),
}));

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <div className="min-h-svh bg-background" />,
    children: [
      {
        element: <LandingLayout />,
        children: [
          {
            path: ROUTES.root,
            ...lazyRoute(() => import("@/features/landing/PublicLanding")),
          },
        ],
      },
      {
        element: (
          <GuestRoute>
            <AuthLayout />
          </GuestRoute>
        ),
        children: [
          {
            path: ROUTES.login,
            handle: {
              back: { to: ROUTES.root, label: "Back to home" },
            } satisfies AuthRouteHandle,
            ...lazyRoute(() => import("@/features/auth/Login")),
          },
          {
            path: ROUTES.signup,
            handle: {
              back: { to: ROUTES.root, label: "Back to home" },
            } satisfies AuthRouteHandle,
            ...lazyRoute(() => import("@/features/auth/Signup")),
          },
          {
            path: ROUTES.verifyOtp,
            handle: {
              back: { to: ROUTES.login, label: "Back to login", replace: true },
            } satisfies AuthRouteHandle,
            ...lazyRoute(() => import("@/features/auth/VerifyOtp")),
          },
        ],
      },
      {
        path: ROUTES.app,
        element: (
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            ...lazyRoute(() => import("@/features/dashboard/Dashboard")),
          },
          {
            path: child(APP_ROUTES.tasks),
            ...lazyRoute(() => import("@/features/task/Tasks")),
          },
          {
            path: child(APP_ROUTES.catalogue),
            ...lazyRoute(() => import("@/features/catalogue/Catalogue")),
          },
          {
            path: child(APP_ROUTES.rfqs),
            ...lazyRoute(() => import("@/features/rfq/Rfqs")),
          },
          {
            path: child(APP_ROUTES.purchaseOrders),
            ...lazyRoute(
              () => import("@/features/purchase-order/PurchaseOrder"),
            ),
          },
          {
            path: child(APP_ROUTES.shipments),
            ...lazyRoute(() => import("@/features/shipment/Shipments")),
          },
          {
            path: child(APP_ROUTES.serviceMilestones),
            ...lazyRoute(
              () => import("@/features/service-milestone/ServiceMilestones"),
            ),
          },
          {
            path: child(APP_ROUTES.invoices),
            ...lazyRoute(() => import("@/features/invoice/Invoices")),
          },
          {
            path: child(APP_ROUTES.accountStatement),
            ...lazyRoute(
              () => import("@/features/account-statement/AccountStatement"),
            ),
          },
          {
            path: child(APP_ROUTES.support),
            ...lazyRoute(() => import("@/features/support/SupportTickets")),
          },
          {
            path: child(APP_ROUTES.settings),
            ...lazyRoute(
              () => import("@/features/business-settings/BusinessSettings"),
            ),
          },
          {
            path: child(APP_ROUTES.help),
            ...lazyRoute(() => import("@/features/help-centre/HelpCentre")),
          },
          {
            path: child(APP_ROUTES.notifications),
            ...lazyRoute(
              () => import("@/features/notifications/Notifications"),
            ),
          },
          ...placeholderRoutes,
          { path: "*", element: <NotFound /> },
        ],
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);
