export type NavIconKey =
  | "overview"
  | "tasks"
  | "catalogue"
  | "rfqs"
  | "orders"
  | "shipments"
  | "milestones"
  | "invoices"
  | "returns"
  | "statement"
  | "brandRegister"
  | "brandReport"
  | "brandCustomerSupport"
  | "brandWebsiteSetting"
  | "support"
  | "help"
  | "settings"
  | "notifications";

export type BadgeKey = "tasks" | "rfqs";

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly path: string;
  readonly icon: NavIconKey;
  readonly end?: boolean;
  readonly badge?: BadgeKey;
  readonly keywords?: readonly string[];
}

export interface NavGroup {
  readonly id: string;
  readonly title: string;
  readonly items: readonly NavItem[];
  readonly requiresBrandAccess?: boolean;
}

export interface FlatNavItem extends NavItem {
  readonly groupTitle: string;
  readonly requiresBrandAccess?: boolean;
}

export interface NavAccess {
  brandAccess: boolean;
}

export interface FromLocationState {
  from: string;
}
