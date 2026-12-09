import { ReturnIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { APP_ROUTES } from "@/constants/routes";
import CapaForm from "@/features/returns/components/forms/CapaForm";
import CreditNoteForm from "@/features/returns/components/forms/CreditNoteForm";
import DisputeForm from "@/features/returns/components/forms/DisputeForm";
import ReopenForm from "@/features/returns/components/forms/ReopenForm";
import ReplacementForm from "@/features/returns/components/forms/ReplacementForm";
import RespondForm from "@/features/returns/components/forms/RespondForm";
import ReturnPageHeader from "@/features/returns/components/ReturnPageHeader";
import { RETURN_ACTION_TITLES } from "@/features/returns/constants";
import type {
  ReturnActionFormProps,
  ReturnActionKey,
} from "@/features/returns/types";
import {
  getReturnActionAvailability,
  getReturnPermissions,
  isReturnActionKey,
} from "@/features/returns/utils";
import { useReturnDetails } from "@/hooks/useReturnDetails";
import { getReturnDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

const FORMS: Record<ReturnActionKey, FC<ReturnActionFormProps>> = {
  respond: RespondForm,
  dispute: DisputeForm,
  "credit-note": CreditNoteForm,
  replacement: ReplacementForm,
  capa: CapaForm,
  reopen: ReopenForm,
};

const ReturnAction: FC = () => {
  const { returnId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useReturnDetails(returnId);

  const detailsPath = returnId
    ? getReturnDetailsPath(returnId)
    : APP_ROUTES.returns;

  if (!isReturnActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={ReturnIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the return case to see what you can do."
          action={{ label: "Open the return case", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Return case"
        id={returnId}
        icon={ReturnIcon}
        backTo={APP_ROUTES.returns}
        backLabel="Back to returns"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getReturnPermissions(record);
  const availability = getReturnActionAvailability(action, record, permissions);
  const title = RETURN_ACTION_TITLES[action];
  const Form = FORMS[action];
  const goBack = () => navigate(detailsPath, { viewTransition: true });

  return (
    <RecordPage narrow>
      <title>{`${title} · ${record.id} · Supplier Portal`}</title>

      <ReturnPageHeader
        record={record}
        eyebrow={title}
        backTo={detailsPath}
        backLabel={`Back to ${record.id}`}
      />

      {availability.allowed ? (
        <Form
          key={`${record.id}-${action}`}
          record={record}
          permissions={permissions}
          onCancel={goBack}
          onReload={refresh}
          onDone={(notice) =>
            navigate(detailsPath, {
              replace: true,
              viewTransition: true,
              state: { notice },
            })
          }
        />
      ) : (
        <RecordLockedState
          title={`${title} isn't available`}
          reason={availability.reason}
          backTo={detailsPath}
          backLabel={`Back to ${record.id}`}
        />
      )}
    </RecordPage>
  );
};

export default ReturnAction;
