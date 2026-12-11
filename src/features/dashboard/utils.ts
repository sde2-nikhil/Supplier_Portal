import type { ActivityItem } from "@/features/dashboard/types";
import { APP_ROUTES } from "@/constants/routes";
import {
  getInvoiceDetailsPath,
  getPurchaseOrderDetailsPath,
  getShipmentDetailsPath,
} from "@/utils/routes";

export const getActivityRoute = (item: ActivityItem): string | undefined => {
  const ref = item.referenceId;

  switch (item.type) {
    case "purchase_order":
      return ref ? getPurchaseOrderDetailsPath(ref) : APP_ROUTES.purchaseOrders;
    case "invoice":
      return ref ? getInvoiceDetailsPath(ref) : APP_ROUTES.invoices;
    case "shipment":
      return ref ? getShipmentDetailsPath(ref) : APP_ROUTES.shipments;
    case "listing":
      return APP_ROUTES.catalogue;
    default:
      return undefined;
  }
};
