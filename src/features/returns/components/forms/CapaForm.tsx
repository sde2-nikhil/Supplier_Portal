import { ShieldIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import DatePicker from "@/components/ui/DatePicker";
import TextAreaField from "@/components/ui/TextAreaField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import ReturnClaimSummary from "@/features/returns/components/ReturnClaimSummary";
import { RETURN_LIMITS } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  CapaValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import {
  addDays,
  downloadReturnDocument,
  validateCapa,
} from "@/features/returns/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const FIELDS = [
  {
    key: "rootCause",
    label: "Root cause *",
    placeholder:
      "Why did it happen — and why did your process let it through? Go past 'operator error'.",
  },
  {
    key: "correctiveAction",
    label: "Corrective action *",
    placeholder:
      "What you did about affected stock: re-inspection, rework, quarantine.",
  },
  {
    key: "preventiveAction",
    label: "Preventive action *",
    placeholder:
      "The process change that stops it recurring: poka-yoke, checklist, training.",
  },
] as const;

const CapaForm: FC<ReturnActionFormProps> = ({
  record,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const capa = record.capa!;
  const previous = capa.submission;
  const rework = capa.review?.outcome === "rework";
  const today = getTodayIsoDate();

  const form = usePoActionForm<CapaValues>(
    {
      rootCause: previous?.rootCause ?? "",
      correctiveAction: previous?.correctiveAction ?? "",
      preventiveAction: previous?.preventiveAction ?? "",
      effectiveFrom: previous?.effectiveFrom ?? today,
      documents: previous?.documents ?? [],
    },
    "capa",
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
      submitLabel={
        rework ? "Resend corrective action" : "Send corrective action"
      }
      submitIcon={<ShieldIcon className="size-4" />}
      footerNote={
        permissions.capaOverdue ? (
          <span className="text-danger">
            Was due {formatDate(capa.dueDate)}
          </span>
        ) : (
          `Due ${formatDate(capa.dueDate)}`
        )
      }
      leaveTitle="Discard your corrective action?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateCapa(current, record),
          (current) =>
            returnsService.submitCapa(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              "Corrective action sent. ARB quality will review it and reply here.",
            );
          },
        )
      }
    >
      <ReturnClaimSummary record={record} />

      {rework && (
        <RecordCallout
          tone="danger"
          title="ARB quality asked for rework"
          meta="Your previous answers are filled in below — improve them and resend."
        >
          {capa.review?.note}
        </RecordCallout>
      )}

      <RecordSectionCard
        title="Root cause & corrective action"
        description="A short 8D: what went wrong, what you fixed, and how it won't happen again."
        delay={2}
      >
        <div className="space-y-5">
          {FIELDS.map((field) => (
            <RecordField
              key={field.key}
              id={`capa-${field.key}`}
              error={errors[field.key]}
            >
              <TextAreaField
                label={field.label}
                rows={3}
                maxLength={RETURN_LIMITS.maxReason}
                showCount
                value={values[field.key]}
                disabled={form.busy}
                placeholder={field.placeholder}
                onChange={(event) => update(field.key, event.target.value)}
              />
            </RecordField>
          ))}

          <div className="grid gap-5 sm:grid-cols-2">
            <RecordField
              id="capa-effectiveFrom"
              error={errors.effectiveFrom}
              hint="From which lot or date the fix applies."
            >
              <DatePicker
                label="Effective from *"
                value={values.effectiveFrom}
                minDate={record.raisedAt.slice(0, 10)}
                maxDate={addDays(today, 90)}
                onChange={(value) => update("effectiveFrom", value)}
              />
            </RecordField>
          </div>

          <RecordField id="capa-documents">
            <AttachmentUploader
              label="8D report, photos or updated control plan (optional)"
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

export default CapaForm;
