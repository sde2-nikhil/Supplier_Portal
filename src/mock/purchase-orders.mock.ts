import type { PurchaseOrderRow } from "@/features/dashboard/types";
import { DASHBOARD_MOCK } from "@/mock/dashboard.mock";

export const PURCHASE_ORDERS_MOCK: PurchaseOrderRow[] = [
  ...DASHBOARD_MOCK.orders,
  {
    id: "PO-2026-0811",
    product: "Nickel strip 0.15 × 8mm",
    quantity: 100,
    unit: "pcs",
    value: 780,
    currency: "USD",
    deliveryDate: "2026-11-04",
    status: "completed",
  },
];
