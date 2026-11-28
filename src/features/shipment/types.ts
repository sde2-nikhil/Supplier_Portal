export type ShipmentStatus = "in_transit" | "receipt_in_progress" | "delivered";

export type ShipmentFilter = "all" | ShipmentStatus;
export type TransportMode = "road" | "air" | "sea" | "rail" | "other";

export interface ShipmentNoticeRequest {
  description: string;
  quantity: number;
  plannedDispatchDate: string;
  expectedArrivalDate: string;
  transportMode: TransportMode;
  carrier: string;
  trackingReference: string;
  packageCount: number;
  packingDocumentName?: string;
}

export interface CreateShipmentInput extends ShipmentNoticeRequest {
  purchaseOrderId: string;
}

export interface ShipmentUpdateInput {
  status: "in_transit" | "receipt_in_progress";
  trackingReference: string;
  expectedArrival: string;
  note: string;
}

export interface ShipmentOrderOption {
  order: import("@/features/dashboard/types").PurchaseOrderRow;
  availableQuantity: number;
}

export interface Shipment {
  id: string;
  description: string;
  purchaseOrderId: string;
  quantity: number;
  unit: string;
  expectedArrival: string;
  status: ShipmentStatus;
  completedSteps: number;
  plannedDispatchDate?: string;
  transportMode?: TransportMode;
  carrier?: string;
  trackingReference?: string;
  packageCount?: number;
  packingDocumentName?: string;
  lastUpdateNote?: string;
}
