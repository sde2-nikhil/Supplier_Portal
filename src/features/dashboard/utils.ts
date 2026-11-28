import type { ActivityItem } from "@/features/dashboard/types";
import { APP_ROUTES } from "@/constants/routes";

export const getActivityRoute = (item: ActivityItem): string | undefined => {
  switch (item.type) {
    case "purchase_order":
      return APP_ROUTES.purchaseOrders;
    case "invoice":
      return APP_ROUTES.invoices;
    case "shipment":
      return APP_ROUTES.shipments;
    case "listing":
      return APP_ROUTES.catalogue;
    default:
      return undefined;
  }
};
