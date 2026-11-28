import type {
  OrderAcceptance,
  OrderChangeRequest,
} from "@/components/modal/PurchaseOrderModal/types";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type { ShipmentNoticeRequest } from "@/features/shipment/types";
import type { ReactNode } from "react";

export type ModalView =
  "details" | "accept" | "decline" | "change" | "shipment";

export type OrderActionState =
  "accept" | "decline" | "change" | "shipment" | null;

export interface PurchaseOrderModalContextValue {
  openPurchaseOrder: (order: PurchaseOrderRow) => void;
}

export interface PurchaseOrderModalProviderProps {
  children: ReactNode;
  onAcceptOrder?: (
    order: PurchaseOrderRow,
    acceptance: OrderAcceptance,
  ) => void | Promise<void>;
  onDeclineOrder?: (
    order: PurchaseOrderRow,
    reason: string,
  ) => void | Promise<void>;
  onRequestOrderChange?: (
    order: PurchaseOrderRow,
    request: OrderChangeRequest,
  ) => void | Promise<void>;
  onCreateShipment?: (
    order: PurchaseOrderRow,
    shipment: ShipmentNoticeRequest,
  ) => void | Promise<void>;
}
