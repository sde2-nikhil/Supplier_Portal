import { ReceiptIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { APP_ROUTES } from "@/constants/routes";
import EscalateForm from "@/features/account-statement/components/forms/EscalateForm";
import ReplyForm from "@/features/account-statement/components/forms/ReplyForm";
import ReviewProposalForm from "@/features/account-statement/components/forms/ReviewProposalForm";
import ReconPageHeader from "@/features/account-statement/components/ReconPageHeader";
import { RECON_ACTION_TITLES } from "@/features/account-statement/constants";
import type {
  ReconActionFormProps,
  ReconActionKey,
} from "@/features/account-statement/types";
import {
  getReconActionAvailability,
  getReconPermissions,
  isReconActionKey,
} from "@/features/account-statement/utils";
import { useReconciliationDetails } from "@/hooks/useReconciliationDetails";
import { getReconciliationDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

const FORMS: Record<ReconActionKey, FC<ReconActionFormProps>> = {
  reply: ReplyForm,
  review: ReviewProposalForm,
  escalate: EscalateForm,
};

const ReconciliationAction: FC = () => {
  const { reconId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useReconciliationDetails(reconId);

  const detailsPath = reconId
    ? getReconciliationDetailsPath(reconId)
    : APP_ROUTES.reconciliations;

  if (!isReconActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={ReceiptIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the reconciliation to see what you can do."
          action={{ label: "Open the reconciliation", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Reconciliation"
        id={reconId}
        icon={ReceiptIcon}
        backTo={APP_ROUTES.reconciliations}
        backLabel="Back to reconciliations"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getReconPermissions(record);
  const availability = getReconActionAvailability(action, record, permissions);
  const title = RECON_ACTION_TITLES[action];
  const Form = FORMS[action];

  return (
    <RecordPage narrow>
      <title>{`${title} · ${record.id} · Supplier Portal`}</title>

      <ReconPageHeader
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
          onCancel={() => navigate(detailsPath, { viewTransition: true })}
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

export default ReconciliationAction;
