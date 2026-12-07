import type { AuthRouteHandle } from "@/app/types";
import { APP_ROUTES } from "@/constants/routes";
import type { PoActionKey } from "@/features/purchase-order/types";

export function isAuthRouteHandle(value: unknown): value is AuthRouteHandle {
  return typeof value === "object" && value !== null;
}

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
