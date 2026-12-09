import { invoicesService } from "@/features/invoice/invoices.service";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this invoice. Check your connection and try again.";

const loadInvoice = (id: string, signal: AbortSignal) =>
  invoicesService.getInvoice(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useInvoiceDetails = (invoiceId: string | undefined) =>
  useRecordDetails(invoiceId, loadInvoice, isNotFound, LOAD_ERROR);
