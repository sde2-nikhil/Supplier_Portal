import {
  BrandAccessRoute,
  GuestRoute,
  ProtectedRoute,
  PublicHelpRoute,
} from "@/app/guards";
import type { AuthRouteHandle } from "@/app/types";
import PageLoader from "@/components/common/PageLoader";
import AuthLayout from "@/components/layout/AuthLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LandingLayout from "@/components/layout/LandingLayout";
import { NAV_ITEMS } from "@/constants/navigation";
import { APP_ROUTES, ROUTES } from "@/constants/routes";
import RouteError from "@/features/extra/RouteError";
import { lazyRoute } from "@/utils/lazyRoute";
import { createBrowserRouter, type RouteObject } from "react-router-dom";

interface AppPage {
  path: string;
  load: Parameters<typeof lazyRoute>[0];
  brandOnly?: boolean;
}

const child = (path: string) => {
  const prefix = `${ROUTES.app}/`;
  if (!path.startsWith(prefix)) {
    throw new Error(`Route "${path}" must start with "${prefix}"`);
  }
  return path.slice(prefix.length);
};

const helpChild = (path: string) => path.slice(`${ROUTES.help}/`.length);

const APP_PAGES: AppPage[] = [
  { path: APP_ROUTES.tasks, load: () => import("@/features/task/Tasks") },
  {
    path: APP_ROUTES.catalogue,
    load: () => import("@/features/catalogue/Catalogue"),
  },
  { path: APP_ROUTES.rfqs, load: () => import("@/features/rfq/Rfqs") },
  {
    path: APP_ROUTES.rfqCreate,
    load: () => import("@/features/rfq/CreateRfq"),
  },
  {
    path: APP_ROUTES.rfqDetails,
    load: () => import("@/features/rfq/RfqDetails"),
  },
  {
    path: APP_ROUTES.rfqQuote,
    load: () => import("@/features/rfq/RfqQuote"),
  },
  {
    path: APP_ROUTES.purchaseOrders,
    load: () => import("@/features/purchase-order/PurchaseOrder"),
  },
  {
    path: APP_ROUTES.purchaseOrderCreate,
    load: () => import("@/features/purchase-order/CreatePurchaseOrder"),
  },
  {
    path: APP_ROUTES.purchaseOrderDetails,
    load: () => import("@/features/purchase-order/PurchaseOrderDetails"),
  },
  {
    path: APP_ROUTES.purchaseOrderAction,
    load: () => import("@/features/purchase-order/PurchaseOrderAction"),
  },
  {
    path: APP_ROUTES.shipments,
    load: () => import("@/features/shipment/Shipments"),
  },
  {
    path: APP_ROUTES.shipmentCreate,
    load: () => import("@/features/shipment/CreateShipment"),
  },
  {
    path: APP_ROUTES.shipmentDetails,
    load: () => import("@/features/shipment/ShipmentDetails"),
  },
  {
    path: APP_ROUTES.shipmentAction,
    load: () => import("@/features/shipment/ShipmentAction"),
  },
  // {
  //   path: APP_ROUTES.serviceMilestones,
  //   load: () => import("@/features/service-milestone/ServiceMilestones"),
  // },
  {
    path: APP_ROUTES.invoices,
    load: () => import("@/features/invoice/Invoices"),
  },
  {
    path: APP_ROUTES.invoiceCreate,
    load: () => import("@/features/invoice/CreateInvoice"),
  },
  {
    path: APP_ROUTES.invoiceDetails,
    load: () => import("@/features/invoice/InvoiceDetails"),
  },
  {
    path: APP_ROUTES.invoiceAction,
    load: () => import("@/features/invoice/InvoiceAction"),
  },
  {
    path: APP_ROUTES.returns,
    load: () => import("@/features/returns/Returns"),
  },
  {
    path: APP_ROUTES.returnCreate,
    load: () => import("@/features/returns/CreateReturn"),
  },
  {
    path: APP_ROUTES.returnDetails,
    load: () => import("@/features/returns/ReturnDetails"),
  },
  {
    path: APP_ROUTES.returnAction,
    load: () => import("@/features/returns/ReturnAction"),
  },
  {
    path: APP_ROUTES.accountStatement,
    load: () => import("@/features/account-statement/AccountStatement"),
  },
  {
    path: APP_ROUTES.accountTransactionDetails,
    load: () => import("@/features/account-statement/TransactionDetails"),
  },
  {
    path: APP_ROUTES.reconciliations,
    load: () => import("@/features/account-statement/Reconciliations"),
  },
  {
    path: APP_ROUTES.reconciliationCreate,
    load: () => import("@/features/account-statement/CreateReconciliation"),
  },
  {
    path: APP_ROUTES.reconciliationDetails,
    load: () => import("@/features/account-statement/ReconciliationDetails"),
  },
  {
    path: APP_ROUTES.reconciliationAction,
    load: () => import("@/features/account-statement/ReconciliationAction"),
  },
  {
    path: APP_ROUTES.brandRegister,
    load: () => import("@/features/brands/BrandRegister"),
    brandOnly: true,
  },
  {
    path: APP_ROUTES.brandReports,
    load: () => import("@/features/brands/BrandReports"),
    brandOnly: true,
  },
  {
    path: APP_ROUTES.brandCustomerSupport,
    load: () => import("@/features/brands/BrandCustomerSupport"),
    brandOnly: true,
  },
  {
    path: APP_ROUTES.brandWebsiteSettings,
    load: () => import("@/features/brands/BrandWebsiteSettings"),
    brandOnly: true,
  },
  {
    path: APP_ROUTES.support,
    load: () => import("@/features/support/SupportTickets"),
  },
  {
    path: APP_ROUTES.supportCreate,
    load: () => import("@/features/support/CreateSupportTicket"),
  },
  {
    path: APP_ROUTES.supportDetails,
    load: () => import("@/features/support/SupportTicketDetails"),
  },
  {
    path: APP_ROUTES.supportAction,
    load: () => import("@/features/support/SupportTicketAction"),
  },
  {
    path: APP_ROUTES.help,
    load: () => import("@/features/help-centre/HelpCentre"),
  },
  {
    path: APP_ROUTES.helpTopic,
    load: () => import("@/features/help-centre/HelpTopicDetails"),
  },
  {
    path: APP_ROUTES.helpArticle,
    load: () => import("@/features/help-centre/HelpArticleDetails"),
  },
  {
    path: APP_ROUTES.settings,
    load: () => import("@/features/business-settings/BusinessSettings"),
  },
  {
    path: APP_ROUTES.newBusinessProfile,
    load: () => import("@/features/business-settings/NewBusinessProfile"),
  },
  {
    path: APP_ROUTES.settingsRequestCreate,
    load: () => import("@/features/business-settings/CreateBusinessRequest"),
  },
  {
    path: APP_ROUTES.settingsRequestDetails,
    load: () => import("@/features/business-settings/BusinessRequestDetails"),
  },
  {
    path: APP_ROUTES.settingsRequestAction,
    load: () => import("@/features/business-settings/BusinessRequestAction"),
  },
  {
    path: APP_ROUTES.teamMemberDetails,
    load: () => import("@/features/business-settings/TeamMemberDetails"),
  },
  {
    path: APP_ROUTES.profile,
    load: () => import("@/features/user-profile/MyProfile"),
  },
  {
    path: APP_ROUTES.notifications,
    load: () => import("@/features/notifications/Notifications"),
  },
];

const implemented = new Set<string>(APP_PAGES.map((p) => p.path));

const toRoute = ({ path, load }: AppPage): RouteObject => ({
  path: child(path),
  ...lazyRoute(load),
});

const appPageRoutes = APP_PAGES.filter((p) => !p.brandOnly).map(toRoute);
const brandPageRoutes = APP_PAGES.filter((p) => p.brandOnly).map(toRoute);

const placeholderRoutes: RouteObject[] = NAV_ITEMS.filter(
  (item) => !item.end && !implemented.has(item.path),
).map((item) => ({
  path: child(item.path),
  ...lazyRoute(() => import("@/features/placeholder/Placeholder")),
}));

const backHome = {
  handle: {
    back: { to: ROUTES.root, label: "Back to home" },
  } satisfies AuthRouteHandle,
};

const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      {
        element: <GuestRoute />,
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
            element: <AuthLayout />,
            children: [
              {
                path: ROUTES.login,
                ...backHome,
                ...lazyRoute(() => import("@/features/auth/Login")),
              },
              {
                path: ROUTES.signup,
                ...backHome,
                ...lazyRoute(() => import("@/features/auth/Signup")),
              },
              {
                path: ROUTES.verifyOtp,
                handle: {
                  back: {
                    to: ROUTES.login,
                    label: "Back to login",
                    replace: true,
                  },
                } satisfies AuthRouteHandle,
                ...lazyRoute(() => import("@/features/auth/VerifyOtp")),
              },
            ],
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
          ...appPageRoutes,
          {
            element: <BrandAccessRoute />,
            children: brandPageRoutes,
          },
          ...placeholderRoutes,
          {
            path: "*",
            ...lazyRoute(() => import("@/features/extra/NotFound")),
          },
        ],
      },
      {
        element: <LandingLayout />,
        children: [
          {
            path: ROUTES.help,
            element: <PublicHelpRoute />,
            children: [
              {
                index: true,
                ...lazyRoute(() => import("@/features/help-centre/HelpCentre")),
              },
              {
                path: helpChild(ROUTES.helpTopic),
                ...lazyRoute(
                  () => import("@/features/help-centre/HelpTopicDetails"),
                ),
              },
              {
                path: helpChild(ROUTES.helpArticle),
                ...lazyRoute(
                  () => import("@/features/help-centre/HelpArticleDetails"),
                ),
              },
            ],
          },
        ],
      },
      { path: "*", ...lazyRoute(() => import("@/features/extra/NotFound")) },
    ],
  },
];

const basename = import.meta.env.BASE_URL.replace(/\/+$/, "") || undefined;

export const router = createBrowserRouter(routes, { basename });

if (import.meta.env.DEV) {
  const seen = new Set<string>();
  for (const r of [...appPageRoutes, ...placeholderRoutes]) {
    if (r.path && seen.has(r.path))
      console.warn(`[router] Duplicate route: ${r.path}`);
    if (r.path) seen.add(r.path);
  }
}
