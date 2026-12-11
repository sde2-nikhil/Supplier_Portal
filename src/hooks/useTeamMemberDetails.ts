import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const LOAD_ERROR =
  "We couldn't load this team member. Check your connection and try again.";

const loadMember = (id: string, signal: AbortSignal) =>
  businessRequestsService.getMember(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

export const useTeamMemberDetails = (memberId: string | undefined) =>
  useRecordDetails(memberId, loadMember, isNotFound, LOAD_ERROR);
