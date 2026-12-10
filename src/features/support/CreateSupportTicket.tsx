import RecordDetailsSkeleton from "@/components/record/RecordDetailsSkeleton";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import CreateSupportTicketForm from "@/features/support/components/forms/CreateSupportTicketForm";
import {
  SUPPORT_LIMITS,
  SUPPORT_LIST_ERROR,
} from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type { CreateSupportTicketValues } from "@/features/support/types";
import {
  getSupportOrigin,
  guessCategoryFromReference,
  isSupportCategory,
} from "@/features/support/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { getSupportTicketPath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const CreateSupportTicket: FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state, retry } = useAsyncData(
    supportTicketsService.getTickets,
    SUPPORT_LIST_ERROR,
  );

  const ref = (params.get("ref") ?? "")
    .trim()
    .slice(0, SUPPORT_LIMITS.maxRelated);
  const subject = (params.get("subject") ?? "")
    .trim()
    .slice(0, SUPPORT_LIMITS.maxSubject);
  const message = (params.get("message") ?? "").slice(
    0,
    SUPPORT_LIMITS.maxMessage,
  );
  const categoryParam = params.get("category");
  const origin = getSupportOrigin(params.get("from"), ref);

  const initial = useMemo<CreateSupportTicketValues>(
    () => ({
      subject,
      category: isSupportCategory(categoryParam)
        ? categoryParam
        : (guessCategoryFromReference(ref) ?? "order"),
      priority: "normal",
      relatedDocument: ref,
      message,
      documents: [],
    }),
    [subject, message, categoryParam, ref],
  );

  return (
    <RecordPage narrow>
      <title>Raise a support ticket · Supplier Portal</title>

      <RecordPageHeader
        eyebrow={origin.eyebrow}
        title="Raise a support ticket"
        reference={ref || "New ticket"}
        meta={<span>Most tickets get a first reply within a day</span>}
        backTo={origin.backTo}
        backLabel={origin.backLabel}
      />

      {state.status === "loading" ? (
        <RecordDetailsSkeleton label="Preparing the ticket form" />
      ) : (
        <CreateSupportTicketForm
          key={params.toString()}
          initial={initial}
          existing={state.status === "success" ? state.data : []}
          presetRef={ref}
          relatedPath={origin.relatedPath}
          onReload={retry}
          onCancel={() => navigate(origin.backTo, { viewTransition: true })}
          onCreated={(ticket) =>
            navigate(getSupportTicketPath(ticket.id), {
              replace: true,
              viewTransition: true,
              state: {
                notice: `Ticket ${ticket.id} raised. ${ticket.assignedTeam} will reply by ${formatIstDateTime(ticket.responseDueAt)}.`,
              },
            })
          }
        />
      )}
    </RecordPage>
  );
};

export default CreateSupportTicket;
