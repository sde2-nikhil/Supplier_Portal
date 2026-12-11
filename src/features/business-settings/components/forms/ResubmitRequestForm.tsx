import ErrorState from "@/components/common/ErrorState";
import RecordCallout from "@/components/record/RecordCallout";
import Skeleton from "@/components/skeleton/Skeleton";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import RequestKindForm from "@/features/business-settings/components/forms/RequestKindForm";
import type { BusinessRequestActionFormProps } from "@/features/business-settings/types";
import { useBusinessContext } from "@/hooks/useBusinessContext";
import { useBusinessWorkspace } from "@/hooks/useBusinessWorkspace";
import { type FC } from "react";

const ResubmitRequestForm: FC<BusinessRequestActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const { state, retry } = useBusinessWorkspace();
  const workspace = state.status === "success" ? state.record : null;
  const business = useBusinessContext(workspace?.profileDetails);

  if (state.status === "error")
    return <ErrorState message={state.message} onRetry={retry} />;
  if (!workspace || !business)
    return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div className="space-y-6">
      {record.decisionNote && (
        <RecordCallout tone="danger" title="Why ARB rejected it">
          {record.decisionNote}
        </RecordCallout>
      )}
      <RequestKindForm
        kind={record.kind}
        workspace={workspace}
        context={business.context}
        addressId={null}
        resubmit={record}
        submitLabel="Resubmit"
        send={(input, current) =>
          businessRequestsService.resubmit(
            record.id,
            input,
            current,
            record.revision,
          )
        }
        onDone={(request) =>
          onDone(
            `Resubmitted as ${request.id}. ARB will review it again.`,
            request.id,
          )
        }
        onCancel={onCancel}
        onReload={onReload}
      />
    </div>
  );
};

export default ResubmitRequestForm;
