import { APP_ROUTES } from "@/constants/routes";
import type { FlatNavItem, NavGroup } from "@/types/navigation.types";

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    id: "workspace",
    title: "Workspace",
    items: [
      {
        id: "overview",
        label: "Overview",
        path: APP_ROUTES.overview,
        icon: "overview",
        end: true,
        keywords: ["home", "dashboard"],
      },
      {
        id: "tasks",
        label: "My tasks",
        path: APP_ROUTES.tasks,
        icon: "tasks",
        badge: "tasks",
        keywords: ["todo", "actions"],
      },
    ],
  },
  {
    id: "supply",
    title: "Supply & fulfilment",
    items: [
      {
        id: "catalogue",
        label: "Catalogue",
        path: APP_ROUTES.catalogue,
        icon: "catalogue",
        keywords: ["products", "listings"],
      },
      {
        id: "rfqs",
        label: "RFQs & quotations",
        path: APP_ROUTES.rfqs,
        icon: "rfqs",
        badge: "rfqs",
        keywords: ["enquiries", "quotes"],
      },
      {
        id: "purchase-orders",
        label: "Purchase orders",
        path: APP_ROUTES.purchaseOrders,
        icon: "orders",
        keywords: ["po", "orders"],
      },
      {
        id: "shipments",
        label: "Shipments",
        path: APP_ROUTES.shipments,
        icon: "shipments",
        keywords: ["delivery", "tracking"],
      },
      // {
      //   id: "service-milestones",
      //   label: "Service milestones",
      //   path: APP_ROUTES.serviceMilestones,
      //   icon: "milestones",
      //   keywords: ["services", "progress"],
      // },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    items: [
      {
        id: "invoices",
        label: "Invoices",
        path: APP_ROUTES.invoices,
        icon: "invoices",
        keywords: ["billing", "payment"],
      },
      {
        id: "returns",
        label: "Returns",
        path: APP_ROUTES.returns,
        icon: "returns",
        keywords: ["credit note", "quality rejection", "discrepancy"],
      },
      {
        id: "account-statement",
        label: "Account statement",
        path: APP_ROUTES.accountStatement,
        icon: "statement",
        keywords: ["payments", "ledger"],
      },
    ],
  },
  {
    id: "brands",
    title: "Brands",
    requiresBrandAccess: true,
    items: [
      {
        id: "brand-register",
        label: "Brand Register",
        path: APP_ROUTES.brandRegister,
        icon: "brandRegister",
        keywords: ["register", "brand"],
      },
      {
        id: "brand-reports",
        label: "Brand Reports",
        path: APP_ROUTES.brandReports,
        icon: "brandReport",
        keywords: ["reports", "analytics"],
      },
      {
        id: "brand-customer-support",
        label: "Brand Customer support",
        path: APP_ROUTES.brandCustomerSupport,
        icon: "brandCustomerSupport",
        keywords: ["help", "customer"],
      },
      {
        id: "brand-website-settings",
        label: "Brand website setting",
        path: APP_ROUTES.brandWebsiteSettings,
        icon: "brandWebsiteSetting",
        keywords: ["website", "configuration"],
      },
    ],
  },
  {
    id: "support",
    title: "Support & settings",
    items: [
      {
        id: "support",
        label: "Support tickets",
        path: APP_ROUTES.support,
        icon: "support",
        keywords: ["help desk", "issue"],
      },
      {
        id: "help",
        label: "Help centre",
        path: APP_ROUTES.help,
        icon: "help",
        keywords: ["guides", "faq"],
      },
      {
        id: "settings",
        label: "Business settings",
        path: APP_ROUTES.settings,
        icon: "settings",
        keywords: ["profile", "company", "users"],
      },
    ],
  },
];

export const NAV_ITEMS: readonly FlatNavItem[] = [
  ...NAV_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      groupTitle: group.title,
      requiresBrandAccess: group.requiresBrandAccess,
    })),
  ),
  {
    id: "profile",
    label: "My profile",
    path: APP_ROUTES.profile,
    icon: "settings",
    groupTitle: "Account",
    keywords: [
      "account",
      "avatar",
      "photo",
      "security",
      "notification preferences",
      "language",
      "time zone",
      "sessions",
    ],
  },
  {
    id: "notifications",
    label: "Notifications",
    path: APP_ROUTES.notifications,
    icon: "notifications",
    groupTitle: "Workspace",
    keywords: ["alerts", "updates"],
  },
];

const MOBILE_TAB_LABELS: Readonly<Record<string, string>> = {
  overview: "Home",
  tasks: "Tasks",
  "purchase-orders": "Orders",
  "account-statement": "Accounts",
};

export const MOBILE_TABS: readonly FlatNavItem[] = NAV_ITEMS.filter(
  (item) => item.id in MOBILE_TAB_LABELS,
).map((item) => ({ ...item, label: MOBILE_TAB_LABELS[item.id] ?? item.label }));
