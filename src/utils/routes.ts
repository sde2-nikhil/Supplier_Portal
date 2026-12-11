import type { AuthRouteHandle } from "@/app/types";
import { APP_ROUTES, ROUTES } from "@/constants/routes";
import type { ReconActionKey } from "@/features/account-statement/types";
import type {
  BusinessRequestActionKey,
  BusinessRequestKind,
  SettingsTab,
} from "@/features/business-settings/types";
import type { InvoiceActionKey } from "@/features/invoice/types";
import type { PoActionKey } from "@/features/purchase-order/types";
import type { ReturnActionKey } from "@/features/returns/types";
import type { ShipmentActionKey } from "@/features/shipment/types";
import type { SupportActionKey } from "@/features/support/types";
import type {
  HelpScope,
  ReconciliationPreset,
  SupportTicketPreset,
} from "@/types/routes.utils.types";

export function isAuthRouteHandle(value: unknown): value is AuthRouteHandle {
  return typeof value === "object" && value !== null;
}

export const withPo = (path: string, poId?: string) =>
  poId ? `${path}?po=${encodeURIComponent(poId)}` : path;

export const getRfqDetailsPath = (rfqId: string): string =>
  APP_ROUTES.rfqDetails.replace(":rfqId", encodeURIComponent(rfqId));

export const getRfqQuotePath = (rfqId: string): string =>
  APP_ROUTES.rfqQuote.replace(":rfqId", encodeURIComponent(rfqId));

export const getPurchaseOrderDetailsPath = (poId: string): string =>
  APP_ROUTES.purchaseOrderDetails.replace(":poId", encodeURIComponent(poId));

export const getPurchaseOrderActionPath = (
  poId: string,
  action: PoActionKey,
): string =>
  APP_ROUTES.purchaseOrderAction
    .replace(":poId", encodeURIComponent(poId))
    .replace(":action", action);

export const getShipmentCreatePath = (poId?: string): string =>
  withPo(APP_ROUTES.shipmentCreate, poId);

export const getShipmentDetailsPath = (shipmentId: string): string =>
  APP_ROUTES.shipmentDetails.replace(
    ":shipmentId",
    encodeURIComponent(shipmentId),
  );

export const getShipmentActionPath = (
  shipmentId: string,
  action: ShipmentActionKey,
): string =>
  APP_ROUTES.shipmentAction
    .replace(":shipmentId", encodeURIComponent(shipmentId))
    .replace(":action", action);

export const getInvoiceCreatePath = (poId?: string): string =>
  withPo(APP_ROUTES.invoiceCreate, poId);

export const getInvoiceDetailsPath = (invoiceId: string): string =>
  APP_ROUTES.invoiceDetails.replace(
    ":invoiceId",
    encodeURIComponent(invoiceId),
  );

export const getInvoiceActionPath = (
  invoiceId: string,
  action: InvoiceActionKey,
): string =>
  APP_ROUTES.invoiceAction
    .replace(":invoiceId", encodeURIComponent(invoiceId))
    .replace(":action", action);

export const getReturnCreatePath = (poId?: string): string =>
  withPo(APP_ROUTES.returnCreate, poId);

export const getReturnDetailsPath = (returnId: string): string =>
  APP_ROUTES.returnDetails.replace(":returnId", encodeURIComponent(returnId));

export const getReturnActionPath = (
  returnId: string,
  action: ReturnActionKey,
): string =>
  APP_ROUTES.returnAction
    .replace(":returnId", encodeURIComponent(returnId))
    .replace(":action", action);

export const getAccountTransactionPath = (transactionId: string): string =>
  APP_ROUTES.accountTransactionDetails.replace(
    ":transactionId",
    encodeURIComponent(transactionId),
  );

export const getReconciliationCreatePath = (
  preset: ReconciliationPreset = {},
): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(preset))
    if (value) params.set(key, value);
  const query = params.toString();
  return query
    ? `${APP_ROUTES.reconciliationCreate}?${query}`
    : APP_ROUTES.reconciliationCreate;
};

export const getReconciliationDetailsPath = (reconId: string): string =>
  APP_ROUTES.reconciliationDetails.replace(
    ":reconId",
    encodeURIComponent(reconId),
  );

export const getReconciliationActionPath = (
  reconId: string,
  action: ReconActionKey,
): string =>
  APP_ROUTES.reconciliationAction
    .replace(":reconId", encodeURIComponent(reconId))
    .replace(":action", action);

export const getSupportCreatePath = (
  preset: SupportTicketPreset = {},
): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(preset))
    if (value) params.set(key, value);
  const query = params.toString();
  return query
    ? `${APP_ROUTES.supportCreate}?${query}`
    : APP_ROUTES.supportCreate;
};

export const getSupportTicketPath = (ticketId: string): string =>
  APP_ROUTES.supportDetails.replace(":ticketId", encodeURIComponent(ticketId));

export const getSupportActionPath = (
  ticketId: string,
  action: SupportActionKey,
): string =>
  APP_ROUTES.supportAction
    .replace(":ticketId", encodeURIComponent(ticketId))
    .replace(":action", action);

export const getSettingsTabPath = (tab: SettingsTab): string =>
  `${APP_ROUTES.settings}?tab=${tab}`;

export const getBusinessRequestCreatePath = (
  kind?: BusinessRequestKind,
  targetId?: string,
): string => {
  const params = new URLSearchParams();
  if (kind) params.set("kind", kind);
  if (kind === "address" && targetId) params.set("address", targetId);
  if (kind === "bank" && targetId) params.set("account", targetId);
  const query = params.toString();
  return query
    ? `${APP_ROUTES.settingsRequestCreate}?${query}`
    : APP_ROUTES.settingsRequestCreate;
};

export const getBusinessRequestPath = (requestId: string): string =>
  APP_ROUTES.settingsRequestDetails.replace(
    ":requestId",
    encodeURIComponent(requestId),
  );

export const getBusinessRequestActionPath = (
  requestId: string,
  action: BusinessRequestActionKey,
): string =>
  APP_ROUTES.settingsRequestAction
    .replace(":requestId", encodeURIComponent(requestId))
    .replace(":action", action);

export const getTeamMemberPath = (memberId: string): string =>
  APP_ROUTES.teamMemberDetails.replace(
    ":memberId",
    encodeURIComponent(memberId),
  );

export const isPublicHelpPath = (pathname: string): boolean =>
  pathname === ROUTES.help || pathname.startsWith(`${ROUTES.help}/`);

export const toAppHelpPath = (pathname: string): string =>
  isPublicHelpPath(pathname)
    ? `${APP_ROUTES.help}${pathname.slice(ROUTES.help.length)}`
    : pathname;

export const getHelpHomePath = (scope: HelpScope = "app"): string =>
  scope === "public" ? ROUTES.help : APP_ROUTES.help;

export const getHelpTopicPath = (
  topicId: string,
  scope: HelpScope = "app",
): string =>
  (scope === "public" ? ROUTES.helpTopic : APP_ROUTES.helpTopic).replace(
    ":topicId",
    encodeURIComponent(topicId),
  );

export const getHelpArticlePath = (
  articleId: string,
  scope: HelpScope = "app",
): string =>
  (scope === "public" ? ROUTES.helpArticle : APP_ROUTES.helpArticle).replace(
    ":articleId",
    encodeURIComponent(articleId),
  );

export const getHelpSearchPath = (
  query: string,
  scope: HelpScope = "app",
): string => {
  const home = getHelpHomePath(scope);
  const q = query.trim();
  return q ? `${home}?q=${encodeURIComponent(q)}` : home;
};

export const getSignInPath = (target: string): string =>
  `${ROUTES.login}?redirect=${encodeURIComponent(target)}`;
