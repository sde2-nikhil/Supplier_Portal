import type { Shipment } from "@/features/shipment/types";
import type { ReactNode } from "react";

export interface ShipmentModalContextValue {
  openCreateShipment: (onUpdated?: () => void) => void;
  openShipmentTracking: (shipment: Shipment, onUpdated?: () => void) => void;
  closeShipmentModal: () => void;
}

export interface ShipmentModalProviderProps {
  children: ReactNode;
}

export type ActiveModal =
  | { type: "create"; onUpdated?: () => void }
  | { type: "tracking"; shipment: Shipment; onUpdated?: () => void }
  | { type: "update"; shipment: Shipment; onUpdated?: () => void }
  | null;
