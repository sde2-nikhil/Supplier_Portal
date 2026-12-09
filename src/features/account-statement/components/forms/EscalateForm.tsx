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
  EscalateValues,
  ReconActionFormProps,
} from "@/features/account-statement/types";
import {
  downloadReconDocument,
  validateEscalate,
} from "@/features/account-statement/utils";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const EscalateForm: FC<ReconActionFormProps> = ({
  record,
  permissions: p,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<EscalateValues>(
    { reason: "", documents: [] },
    "recon-escalate",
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
      submitLabel="Escalate"
      submitIcon={<SendIcon className="size-4" />}
      footerNote={`Open until ${formatDate(p.escalateUntil)}`}
      leaveTitle="Discard your escalation?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateEscalate,
          (current) =>
            accountStatementService.escalate(
              record.id,
              current,
              record.revision,
            ),
          () => {
            allowNavigation();
            onDone(
              "Escalated. The finance controller will review your evidence.",
            );
          },
        )
      }
    >
      <ReconSummaryCard record={record} />

      {record.closeNote && (
        <RecordCallout
          tone="neutral"
          title="Why ARB closed it"
          className="[animation-delay:60ms]"
        >
          {record.closeNote}
        </RecordCallout>
      )}

      <RecordCallout
        tone="warning"
        title="You can escalate once"
        className="[animation-delay:120ms]"
      >
        A senior finance controller reviews the case. Their decision is final,
        so include every document that supports your numbers.
      </RecordCallout>

      <RecordSectionCard title="Why ARB's decision is wrong" delay={3}>
        <div className="space-y-5">
          <RecordField id="recon-escalate-reason" error={errors.reason}>
            <TextAreaField
              label="Explanation *"
              rows={5}
              maxLength={RECON_LIMITS.maxDetail}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. ARB's buyer approved the revised price by email on 12 Oct — attached. The PO amendment was never issued on their side."
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          <RecordField id="recon-escalate-documents" error={errors.documents}>
            <AttachmentUploader
              label="Evidence *"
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

export default EscalateForm;
