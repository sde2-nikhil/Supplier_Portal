import { SendIcon } from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { SUPPORT_LIMITS } from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  SupportActionFormProps,
  SupportEscalateValues,
} from "@/features/support/types";
import { validateEscalate } from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const EscalateTicketForm: FC<SupportActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<SupportEscalateValues>(
    { reason: "" },
    "escalate",
  );
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Escalate"
      submitIcon={<SendIcon className="size-4" />}
      footerNote="A team lead replies within 4 hours"
      leaveTitle="Discard your escalation?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateEscalate,
          (current) =>
            supportTicketsService.escalate(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone("Escalated. A team lead will reply within 4 hours.");
          },
        )
      }
    >
      <RecordCallout
        tone="danger"
        title="ARB support missed its response target"
        meta={`Reply was due ${formatIstDateTime(record.responseDueAt)} · ${record.assignedTeam}`}
      >
        Escalating sends the ticket to a team lead. You can escalate a ticket
        only once.
      </RecordCallout>

      <RecordSectionCard title="Why does this need a team lead?" delay={2}>
        <RecordField id="escalate-reason" error={errors.reason}>
          <TextAreaField
            label="Reason *"
            rows={4}
            maxLength={SUPPORT_LIMITS.maxReason}
            showCount
            value={values.reason}
            disabled={form.busy}
            placeholder="e.g. Our next dispatch is on hold until this payment is cleared."
            onChange={(event) => update("reason", event.target.value)}
          />
        </RecordField>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default EscalateTicketForm;
