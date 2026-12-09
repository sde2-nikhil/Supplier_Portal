import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import ReturnClaimSummary from "@/features/returns/components/ReturnClaimSummary";
import { RETURN_LIMITS } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  DisputeValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import {
  downloadReturnDocument,
  validateDispute,
} from "@/features/returns/utils";
import { type FC } from "react";

const DisputeForm: FC<ReturnActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<DisputeValues>(
    { reason: "", documents: [] },
    "dispute",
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
      submitLabel="Send dispute"
      submitIcon={<SendIcon className="size-4" />}
      footerNote="The response deadline pauses while ARB reviews your dispute."
      leaveTitle="Discard your dispute?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateDispute,
          (current) =>
            returnsService.dispute(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              "Dispute sent. ARB quality will review your evidence and reply here.",
            );
          },
        )
      }
    >
      <ReturnClaimSummary record={record} />

      <RecordCallout
        tone="warning"
        title="You can dispute a claim once"
        className="[animation-delay:60ms]"
      >
        If ARB upholds the claim, you'll have{" "}
        {RETURN_LIMITS.upheldExtensionDays} days to settle with a credit note or
        replacement. Strong evidence gets the fastest answer.
      </RecordCallout>

      <RecordSectionCard title="Why you disagree" delay={2}>
        <div className="space-y-5">
          <RecordField id="dispute-reason" error={errors.reason}>
            <TextAreaField
              label="Explanation *"
              rows={5}
              maxLength={RETURN_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. Our outgoing inspection passed all 100 units at 48.0 ± 0.5 V. The test rig used a 12 A load, above the 10 A rating."
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          <RecordField id="dispute-documents" error={errors.documents}>
            <AttachmentUploader
              label="Evidence *"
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

export default DisputeForm;
