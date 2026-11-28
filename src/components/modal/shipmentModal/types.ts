import type { Shipment } from "@/features/shipment/types";

export interface CreateShipmentModalProps {
  onClose: () => void;
  onCreated?: () => void;
}

export interface ShipmentTrackingModalProps {
  shipment: Shipment;
  onClose: () => void;
  onAskQuestion: () => void;
  onUpdateDispatch: () => void;
}

export interface UpdateDispatchModalProps {
  shipment: Shipment;
  onClose: () => void;
  onUpdated?: () => void;
}
