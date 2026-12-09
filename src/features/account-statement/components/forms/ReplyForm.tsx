import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconSummaryCard from "@/features/account-statement/components/ReconSummaryCard";
import { RECON_LIMITS } from "@/features/account-statement/constants";
import type {
  ReconActionFormProps,
  ReplyValues,
} from "@/features/account-statement/types";
import {
  downloadReconDocument,
  validateReply,
} from "@/features/account-statement/utils";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const ReplyForm: FC<ReconActionFormProps> = ({
  record,
  permissions: p,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<ReplyValues>(
    { text: "", documents: [] },
    "recon-reply",
  );
  const { values, errors, update } = form;
  const question = [...record.messages]
    .reverse()
    .find((message) => message.from !== "supplier");

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Send reply"
      submitIcon={<SendIcon className="size-4" />}
      footerNote={
        p.deadlinePassed
          ? "Overdue — send it as soon as you can."
          : `Due ${formatDate(record.respondBy)}`
      }
      leaveTitle="Discard your reply?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateReply,
          (current) =>
            accountStatementService.reply(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone("Reply sent. ARB finance will continue the review.");
          },
        )
      }
    >
      <ReconSummaryCard record={record} />

      {question && (
        <RecordCallout
          tone="info"
          title="ARB finance asked"
          meta={formatIstDateTime(question.at)}
          className="[animation-delay:60ms]"
        >
          {question.text}
        </RecordCallout>
      )}

      <RecordSectionCard title="Your answer" delay={2}>
        <div className="space-y-5">
          <RecordField id="recon-reply-text" error={errors.text}>
            <TextAreaField
              label="Reply *"
              rows={5}
              maxLength={RECON_LIMITS.maxDetail}
              showCount
              value={values.text}
              disabled={form.busy}
              placeholder="e.g. Attached is our bank's letter confirming no credit under that UTR. Our account is …4417 at HDFC."
              onChange={(event) => update("text", event.target.value)}
            />
          </RecordField>
          <RecordField id="recon-reply-documents" error={errors.documents}>
            <AttachmentUploader
              label="Attachments (optional)"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={accountStatementService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={(file) => downloadReconDocument(record, file)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReplyForm;
