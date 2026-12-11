import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import { BUSINESS_LIST_ERROR } from "@/features/business-settings/requestConstants";
import { useAuth } from "@/hooks/useAuth";
import { useRecordDetails } from "@/hooks/useRecordDetails";

const loadWorkspace = (_scope: string, signal: AbortSignal) =>
  businessRequestsService.getWorkspace(signal);

const never = () => false;

export const useBusinessWorkspace = () => {
  const { session } = useAuth();
  const scope = session
    ? `${session.user.mobile}:${session.supplier.name}:${session.supplier.country}`
    : undefined;
  return useRecordDetails(scope, loadWorkspace, never, BUSINESS_LIST_ERROR);
};
