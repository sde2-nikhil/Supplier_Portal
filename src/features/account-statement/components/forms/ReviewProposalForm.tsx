import { CheckCircleIcon, CloseIcon, SendIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconItemsCard from "@/features/account-statement/components/ReconItemsCard";
import { RECON_LIMITS } from "@/features/account-statement/constants";
import type {
  ReconActionFormProps,
  ReviewValues,
} from "@/features/account-statement/types";
import {
  downloadReconDocument,
  formatSigned,
  validateReview,
} from "@/features/account-statement/utils";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

const ReviewProposalForm: FC<ReconActionFormProps> = ({
  record,
  permissions: p,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<ReviewValues>(
    { outcome: "accept", reason: "", documents: [] },
    "recon-review",
  );
  const { values, errors, update } = form;
  const proposal = record.proposal;
  const net = proposal?.net ?? 0;
  const accepting = values.outcome === "accept";

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={accepting ? "Accept & post" : "Decline & escalate"}
      submitIcon={
        accepting ? (
          <CheckCircleIcon className="size-4" />
        ) : (
          <SendIcon className="size-4" />
        )
      }
      footerNote={
        accepting
          ? `${formatSigned(net, record.currency)} posts to your statement now`
          : "The finance controller reviews your reasons"
      }
      leaveTitle="Leave without answering?"
      onSubmit={(allowNavigation) =>
        form.submit(
          validateReview,
          (current) =>
            accountStatementService.reviewProposal(
              record.id,
              current,
              record.revision,
            ),
          () => {
            allowNavigation();
            onDone(
              accepting
                ? `Accepted. ${formatSigned(net, record.currency)} is posted to your account statement.`
                : "Declined. Your case is with the ARB finance controller.",
            );
          },
        )
      }
    >
      {proposal && (
        <RecordCallout
          tone="info"
          title={`ARB proposes ${formatSigned(net, record.currency)} of ${formatSigned(p.difference, record.currency)}`}
          meta={formatIstDateTime(proposal.at)}
        >
          {proposal.note}
        </RecordCallout>
      )}

      <ReconItemsCard record={record} delay={1} />

      <RecordSectionCard title="Your answer" delay={2}>
        <RecordChoiceCards
          label="Your answer"
          hideLabel
          value={values.outcome}
          disabled={form.busy}
          onChange={(value) => update("outcome", value)}
          options={[
            {
              value: "accept",
              label: "Accept the proposal",
              description: `Post ${formatSigned(net, record.currency)} and close the case.`,
              icon: CheckCircleIcon,
            },
            {
              value: "decline",
              label: "Decline and escalate",
              description:
                "Send it to the finance controller with your reasons.",
              icon: CloseIcon,
            },
          ]}
        />

        <AnimatedHeight open={!accepting}>
          <div className="space-y-5 pt-5">
            <RecordField id="recon-review-reason" error={errors.reason}>
              <TextAreaField
                label="What you disagree with *"
                rows={4}
                maxLength={RECON_LIMITS.maxDetail}
                showCount
                value={values.reason}
                disabled={form.busy || accepting}
                placeholder="e.g. The freight line is payable — PO terms changed to CIF on the second amendment."
                onChange={(event) => update("reason", event.target.value)}
              />
            </RecordField>
            <RecordField id="recon-review-documents">
              <AttachmentUploader
                label="Evidence (recommended)"
                value={values.documents}
                onChange={(files) => update("documents", files)}
                upload={accountStatementService.uploadDocument}
                rules={PO_DOCUMENT_RULES}
                disabled={form.busy || accepting}
                onBusyChange={form.onBusyChange}
                onDownload={(file) => downloadReconDocument(record, file)}
              />
            </RecordField>
          </div>
        </AnimatedHeight>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReviewProposalForm;
