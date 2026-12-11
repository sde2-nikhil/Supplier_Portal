import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this request. Check your connection and try again.";

const loadRequest = (id: string, signal: AbortSignal) =>
  businessRequestsService.getRequest(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useBusinessRequestDetails = (requestId: string | undefined) =>
  useRecordDetails(requestId, loadRequest, isNotFound, LOAD_ERROR);
