import { ClipboardIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import RequestBlockedState from "@/features/business-settings/components/requests/RequestBlockedState";
import RequestPageHeader from "@/features/business-settings/components/requests/RequestPageHeader";
import RespondInfoForm from "@/features/business-settings/components/forms/RespondInfoForm";
import ResubmitRequestForm from "@/features/business-settings/components/forms/ResubmitRequestForm";
import { REQUEST_ACTION_TITLES } from "@/features/business-settings/requestConstants";
import {
  getRequestActionAvailability,
  isRequestActionKey,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessRequestActionFormProps,
  BusinessRequestActionKey,
} from "@/features/business-settings/types";
import { useBusinessRequestDetails } from "@/hooks/useBusinessRequestDetails";
import { getBusinessRequestPath, getSettingsTabPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

const FORMS: Record<
  BusinessRequestActionKey,
  FC<BusinessRequestActionFormProps>
> = {
  respond: RespondInfoForm,
  resubmit: ResubmitRequestForm,
};

const BusinessRequestAction: FC = () => {
  const { requestId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useBusinessRequestDetails(requestId);

  const detailsPath = requestId
    ? getBusinessRequestPath(requestId)
    : getSettingsTabPath("requests");

  if (!isRequestActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={ClipboardIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the request to see what you can do."
          action={{ label: "Open the request", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Request"
        id={requestId}
        icon={ClipboardIcon}
        backTo={getSettingsTabPath("requests")}
        backLabel="Back to change requests"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const availability = getRequestActionAvailability(action, record);
  const title = REQUEST_ACTION_TITLES[action];
  const Form = FORMS[action];

  return (
    <RecordPage narrow>
      <title>{`${title} · ${record.id} · Supplier Portal`}</title>

      <RequestPageHeader
        record={record}
        eyebrow={title}
        backTo={detailsPath}
        backLabel={`Back to ${record.id}`}
      />

      {availability.allowed ? (
        <Form
          key={`${record.id}-${action}-${record.revision}`}
          record={record}
          onCancel={() => navigate(detailsPath, { viewTransition: true })}
          onReload={refresh}
          onDone={(notice, nextId) =>
            navigate(getBusinessRequestPath(nextId ?? record.id), {
              replace: true,
              viewTransition: true,
              state: { notice },
            })
          }
        />
      ) : (
        <RequestBlockedState
          title={`${title} isn't available`}
          reason={availability.reason}
          openRequestId={availability.openRequestId}
          backTo={detailsPath}
          backLabel={`Back to ${record.id}`}
        />
      )}
    </RecordPage>
  );
};

export default BusinessRequestAction;
