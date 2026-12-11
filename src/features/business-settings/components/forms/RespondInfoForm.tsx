import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import {
  BUSINESS_DOCUMENT_RULES,
  BUSINESS_LIMITS,
} from "@/features/business-settings/requestConstants";
import {
  getLatestArbMessage,
  validateRespond,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessRequestActionFormProps,
  RespondRequestValues,
} from "@/features/business-settings/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { downloadSupportDocument } from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const ID = "respond";

const RespondInfoForm: FC<BusinessRequestActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<RespondRequestValues>(
    { message: "", documents: [] },
    ID,
  );
  const { values, errors, update } = form;
  const question = getLatestArbMessage(record);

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
      footerNote="The review restarts when you reply"
      leaveTitle="Discard your reply?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateRespond,
          (current) =>
            businessRequestsService.respond(
              record.id,
              current,
              record.revision,
            ),
          () => {
            allowNavigation();
            onDone("Reply sent. ARB has picked the review back up.");
          },
        )
      }
    >
      {question && (
        <RecordCallout
          tone="danger"
          title="ARB asked"
          meta={formatIstDateTime(question.at)}
        >
          {question.text}
        </RecordCallout>
      )}

      <RecordSectionCard title="Your answer" delay={1}>
        <div className="space-y-4">
          <RecordField id={`${ID}-message`} error={errors.message}>
            <TextAreaField
              label="Message *"
              rows={4}
              maxLength={BUSINESS_LIMITS.maxMessage}
              showCount
              value={values.message}
              disabled={form.busy}
              placeholder="Answer the question and mention any files you attach."
              onChange={(event) => update("message", event.target.value)}
            />
          </RecordField>
          <RecordField id={`${ID}-documents`} error={errors.documents}>
            <AttachmentUploader
              label="Documents (optional)"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={businessRequestsService.uploadDocument}
              rules={BUSINESS_DOCUMENT_RULES}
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

export default RespondInfoForm;
