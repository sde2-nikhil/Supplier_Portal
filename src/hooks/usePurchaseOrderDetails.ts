import {
  PoServiceError,
  purchaseOrdersService,
} from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this purchase order. Check your connection and try again.";

const loadPurchaseOrder = (id: string, signal: AbortSignal) =>
  purchaseOrdersService.getPurchaseOrder(id, signal);

const isPoNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const usePurchaseOrderDetails = (poId: string | undefined) =>
  useRecordDetails(poId, loadPurchaseOrder, isPoNotFound, LOAD_ERROR);
