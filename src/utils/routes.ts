import type { AuthRouteHandle } from "@/app/types";
import { APP_ROUTES } from "@/constants/routes";

export function isAuthRouteHandle(value: unknown): value is AuthRouteHandle {
  return typeof value === "object" && value !== null;
}

export const getRfqDetailsPath = (rfqId: string): string =>
  APP_ROUTES.rfqDetails.replace(":rfqId", encodeURIComponent(rfqId));

export const getRfqQuotePath = (rfqId: string): string =>
  APP_ROUTES.rfqQuote.replace(":rfqId", encodeURIComponent(rfqId));
