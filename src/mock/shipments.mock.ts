import type { Shipment } from "@/features/shipment/types";

export const SHIPMENTS_MOCK: Shipment[] = [
  {
    id: "SHP-2026-0128",
    description: "Sea freight · Shenzhen → Greater Noida",
    purchaseOrderId: "PO-2026-0838",
    quantity: 50,
    unit: "pcs",
    expectedArrival: "2026-11-12",
    status: "in_transit",
    completedSteps: 4,
  },
  {
    id: "SHP-2026-0121",
    description: "Battery charger consignment",
    purchaseOrderId: "PO-2026-0826",
    quantity: 100,
    unit: "pcs",
    expectedArrival: "2026-11-09",
    status: "receipt_in_progress",
    completedSteps: 4,
  },
  {
    id: "SHP-2026-0114",
    description: "November delivery",
    purchaseOrderId: "PO-2026-0811",
    quantity: 100,
    unit: "pcs",
    expectedArrival: "2026-11-04",
    status: "delivered",
    completedSteps: 5,
  },
];
