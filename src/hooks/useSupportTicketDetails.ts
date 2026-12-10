import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this support ticket. Check your connection and try again.";

const loadTicket = (id: string, signal: AbortSignal) =>
  supportTicketsService.getTicket(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useSupportTicketDetails = (ticketId: string | undefined) =>
  useRecordDetails(ticketId, loadTicket, isNotFound, LOAD_ERROR);
