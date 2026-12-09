import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this transaction. Check your connection and try again.";

const loadTransaction = (id: string, signal: AbortSignal) =>
  accountStatementService.getTransaction(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useTransactionDetails = (transactionId: string | undefined) =>
  useRecordDetails(transactionId, loadTransaction, isNotFound, LOAD_ERROR);
