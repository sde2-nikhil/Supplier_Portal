import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { returnsService } from "@/features/returns/returns.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this return case. Check your connection and try again.";

const loadReturn = (id: string, signal: AbortSignal) =>
  returnsService.getReturn(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useReturnDetails = (returnId: string | undefined) =>
  useRecordDetails(returnId, loadReturn, isNotFound, LOAD_ERROR);
