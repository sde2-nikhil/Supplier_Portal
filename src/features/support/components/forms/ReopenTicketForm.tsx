import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  SUPPORT_DOCUMENT_RULES,
  SUPPORT_LIMITS,
} from "@/features/support/constants";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type {
  SupportActionFormProps,
  SupportReopenValues,
} from "@/features/support/types";
import {
  downloadSupportDocument,
  validateReopen,
} from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const ReopenTicketForm: FC<SupportActionFormProps> = ({
  record,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<SupportReopenValues>(
    { reason: "", documents: [] },
    "reopen",
  );
  const { values, errors, update } = form;
  const resolution = [...record.messages]
    .reverse()
    .find((message) => message.kind === "resolution");

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Reopen ticket"
      submitIcon={<SendIcon className="size-4" />}
      footerNote={`Reopen window closes ${formatDate(permissions.reopenUntil)}`}
      leaveTitle="Discard your reopen request?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateReopen,
          (current) =>
            supportTicketsService.reopen(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              `Ticket reopened. ${record.assignedTeam} will pick it up again.`,
            );
          },
        )
      }
    >
      {resolution && (
        <RecordCallout
          tone="success"
          title={`${resolution.author}'s resolution`}
          meta={formatIstDateTime(resolution.at)}
        >
          {resolution.text}
        </RecordCallout>
      )}

      <RecordCallout
        tone="warning"
        title={`You can reopen this ticket ${permissions.reopensLeft} more ${permissions.reopensLeft === 1 ? "time" : "times"}`}
      >
        Use it when the same problem is still there. For a new problem, raise a
        new ticket.
      </RecordCallout>

      <RecordSectionCard title="What's still wrong?" delay={2}>
        <div className="space-y-5">
          <RecordField id="reopen-reason" error={errors.reason}>
            <TextAreaField
              label="Reason *"
              rows={4}
              maxLength={SUPPORT_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. The SKU mapping was fixed but LST-1042 still doesn't show in RFQs for 48V packs."
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          <RecordField id="reopen-documents">
            <AttachmentUploader
              label="Screenshots or documents (optional)"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={supportTicketsService.uploadDocument}
              rules={SUPPORT_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={downloadSupportDocument}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReopenTicketForm;
