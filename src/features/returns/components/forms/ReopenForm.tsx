import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { RETURN_LIMITS } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  ReopenValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import {
  downloadReturnDocument,
  outcomeLabel,
  validateReopen,
} from "@/features/returns/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const ReopenForm: FC<ReturnActionFormProps> = ({
  record,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const settlement = record.settlement!;
  const form = usePoActionForm<ReopenValues>(
    { reason: "", documents: [] },
    "reopen",
  );
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Reopen case"
      submitIcon={<SendIcon className="size-4" />}
      footerNote={`Reopen window closes ${formatDate(permissions.reopenUntil)}`}
      leaveTitle="Discard your reopen request?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateReopen,
          (current) =>
            returnsService.reopen(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              "Case reopened. The buyer will review it — the original settlement stays until they decide.",
            );
          },
        )
      }
    >
      <RecordCallout
        tone="success"
        title={`Current settlement: ${outcomeLabel(settlement.outcome)}`}
        meta={`${formatIstDateTime(settlement.at)}${settlement.reference ? ` · ${settlement.reference}` : ""}`}
      >
        {settlement.amount !== undefined &&
          formatCurrency(settlement.amount, record.currency)}
      </RecordCallout>

      <RecordCallout tone="warning" title="You can reopen a case only once">
        Use it when the posted adjustment is wrong, or a replacement also
        failed. For anything else, ask a question from the case page.
      </RecordCallout>

      <RecordSectionCard title="What's wrong with the settlement?" delay={2}>
        <div className="space-y-5">
          <RecordField id="reopen-reason" error={errors.reason}>
            <TextAreaField
              label="Reason *"
              rows={4}
              maxLength={RETURN_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. Finance posted the adjustment twice — once against INV-118 and again against INV-121."
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          <RecordField id="reopen-documents">
            <AttachmentUploader
              label="Supporting documents (optional)"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={returnsService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={(file) => downloadReturnDocument(record, file)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReopenForm;
