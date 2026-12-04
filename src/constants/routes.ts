export const ROUTES = {
  root: "/",
  login: "/login",
  verifyOtp: "/verify-otp",
  signup: "/signup",
  help: "/help",
  app: "/app",
} as const;

export const APP_ROUTES = {
  overview: "/app",
  tasks: "/app/tasks",
  catalogue: "/app/catalogue",
  rfqs: "/app/rfqs",
  purchaseOrders: "/app/purchase-orders",
  shipments: "/app/shipments",
  serviceMilestones: "/app/service-milestones",
  invoices: "/app/invoices",
  returns: "/app/returns",
  accountStatement: "/app/account-statement",
  brandRegister: "/app/brands/register",
  brandReports: "/app/brands/reports",
  brandCustomerSupport: "/app/brands/customer-support",
  brandWebsiteSettings: "/app/brands/website-settings",
  support: "/app/support",
  help: "/app/help",
  settings: "/app/settings",
  notifications: "/app/notifications",
};
