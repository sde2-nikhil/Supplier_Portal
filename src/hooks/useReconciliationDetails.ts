import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this reconciliation. Check your connection and try again.";

const loadReconciliation = (id: string, signal: AbortSignal) =>
  accountStatementService.getReconciliation(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useReconciliationDetails = (reconId: string | undefined) =>
  useRecordDetails(reconId, loadReconciliation, isNotFound, LOAD_ERROR);
