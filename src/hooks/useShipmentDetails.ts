import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { shipmentsService } from "@/features/shipment/shipments.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this shipment. Check your connection and try again.";

const loadShipment = (id: string, signal: AbortSignal) =>
  shipmentsService.getShipment(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useShipmentDetails = (shipmentId: string | undefined) =>
  useRecordDetails(shipmentId, loadShipment, isNotFound, LOAD_ERROR);
