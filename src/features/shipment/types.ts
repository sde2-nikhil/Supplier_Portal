import type {
  PoPermissions,
  PoShipment,
  PoShipmentValues,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import type { UploadedFile } from "@/types/upload.types";

export type TransportMode = "road" | "air" | "sea" | "rail" | "other";

export type ShipmentLane = "domestic" | "international";
export type ShipmentLaneFilter = "all" | ShipmentLane;

export type Incoterm = "EXW" | "FCA" | "FOB" | "CIF" | "DAP" | "DDP";

export type ShipmentStage =
  | "booked"
  | "picked_up"
  | "out_for_delivery"
  | "export_cleared"
  | "departed"
  | "arrived_port"
  | "customs_cleared"
  | "delivered";

export type ShipmentStatus =
  | "booked"
  | "in_transit"
  | "customs"
  | "action_needed"
  | "delivered"
  | "cancelled";

export type ShipmentFilter = "all" | ShipmentStatus;

export type ShipmentActor =
  "supplier" | "buyer" | "carrier" | "customs" | "system";

export type ShipmentActionKey = "update" | "delay" | "customs";

export type ShipmentDemoAction =
  | "arrive_port"
  | "customs_query"
  | "clear_customs"
  | "out_for_delivery"
  | "receive";

export interface ShipmentEvent {
  id: string;
  at: string;
  actor: ShipmentActor;
  title: string;
  description?: string;
  location?: string;
  stage?: ShipmentStage;
}

export interface ShipmentDelay {
  at: string;
  previousArrival: string;
  newArrival: string;
  reason: string;
}

export interface CustomsQuery {
  raisedAt: string;
  message: string;
  requestedDocuments: string;
  response?: {
    note: string;
    documents: UploadedFile[];
    at: string;
  };
  resolvedAt?: string;
}

export interface ShipmentLogistics {
  originCountry: string;
  destinationCountry: string;
  originLocation: string;
  destinationLocation: string;
  stage: ShipmentStage;
  ewayBillNumber?: string;
  vehicleNumber?: string;
  incoterm?: Incoterm;
  portOfLoading?: string;
  portOfDischarge?: string;
  hsCode?: string;
  shippingBillNumber?: string;
  billOfLading?: string;
  vesselOrFlight?: string;
  containerNumber?: string;
  tradeDocuments: UploadedFile[];
  customsQuery?: CustomsQuery;
  delays: ShipmentDelay[];
  events: ShipmentEvent[];
  cancelReason?: string;
  cancelledAt?: string;
}

export interface ShipmentView {
  id: string;
  po: PurchaseOrderItem;
  shipment: PoShipment;
  logistics: ShipmentLogistics;
  lane: ShipmentLane;
  status: ShipmentStatus;
}

export interface ShipmentPermissions {
  nextSupplierStage: ShipmentStage | null;
  canPostUpdate: boolean;
  canReportDelay: boolean;
  canCancel: boolean;
  canRespondCustoms: boolean;
  arrivalOverdue: boolean;
  lateAgainstPo: boolean;
  canInvoice: boolean;
  lockedReason?: string;
}

export interface CreateShipmentValues extends PoShipmentValues {
  purchaseOrderId: string;
  originCountry: string;
  originLocation: string;
  destinationLocation: string;
  ewayBillNumber: string;
  vehicleNumber: string;
  incoterm: Incoterm;
  portOfLoading: string;
  portOfDischarge: string;
  hsCode: string;
  tradeDocuments: UploadedFile[];
}

export interface TrackingUpdateValues {
  stage: ShipmentStage | "location";
  location: string;
  note: string;
  trackingReference: string;
  shippingBillNumber: string;
  billOfLading: string;
  vesselOrFlight: string;
  containerNumber: string;
}

export interface ReportDelayValues {
  newArrival: string;
  reason: string;
}

export interface CustomsResponseValues {
  note: string;
  documents: UploadedFile[];
}

export interface ShipmentOrderOption {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
}

export interface ShipmentActionFormProps {
  view: ShipmentView;
  permissions: ShipmentPermissions;
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export type BusyKey = "cancel" | ShipmentDemoAction | null;
