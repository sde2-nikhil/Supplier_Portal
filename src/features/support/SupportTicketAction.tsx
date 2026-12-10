import { ChatIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import RecordLockedState from "@/components/record/RecordLockedState";
import RecordPage from "@/components/record/RecordPage";
import RecordStateView from "@/components/record/RecordStateView";
import { APP_ROUTES } from "@/constants/routes";
import EscalateTicketForm from "@/features/support/components/forms/EscalateTicketForm";
import ReopenTicketForm from "@/features/support/components/forms/ReopenTicketForm";
import SupportPageHeader from "@/features/support/components/SupportPageHeader";
import { SUPPORT_ACTION_TITLES } from "@/features/support/constants";
import type {
  SupportActionFormProps,
  SupportActionKey,
} from "@/features/support/types";
import {
  getSupportActionAvailability,
  getSupportPermissions,
  isSupportActionKey,
} from "@/features/support/utils";
import { useSupportTicketDetails } from "@/hooks/useSupportTicketDetails";
import { getSupportTicketPath } from "@/utils/routes";
import { type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";

const FORMS: Record<SupportActionKey, FC<SupportActionFormProps>> = {
  reopen: ReopenTicketForm,
  escalate: EscalateTicketForm,
};

const SupportTicketAction: FC = () => {
  const { ticketId, action } = useParams();
  const navigate = useNavigate();
  const { state, retry, refresh } = useSupportTicketDetails(ticketId);

  const detailsPath = ticketId
    ? getSupportTicketPath(ticketId)
    : APP_ROUTES.support;

  if (!isSupportActionKey(action)) {
    return (
      <RecordPage>
        <title>Page not found · Supplier Portal</title>
        <EmptyState
          icon={ChatIcon}
          title="This action doesn't exist"
          description="The link may be incomplete. Open the ticket to see what you can do."
          action={{ label: "Open the ticket", to: detailsPath }}
        />
      </RecordPage>
    );
  }

  if (state.status !== "success") {
    return (
      <RecordStateView
        state={state}
        noun="Support ticket"
        id={ticketId}
        icon={ChatIcon}
        backTo={APP_ROUTES.support}
        backLabel="Back to support tickets"
        onRetry={retry}
      />
    );
  }

  const record = state.record;
  const permissions = getSupportPermissions(record);
  const availability = getSupportActionAvailability(
    action,
    record,
    permissions,
  );
  const title = SUPPORT_ACTION_TITLES[action];
  const Form = FORMS[action];
  const goBack = () => navigate(detailsPath, { viewTransition: true });

  return (
    <RecordPage narrow>
      <title>{`${title} · ${record.id} · Supplier Portal`}</title>

      <SupportPageHeader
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

export default SupportTicketAction;
