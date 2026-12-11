import { SendIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import SelectField from "@/components/ui/SelectField";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import { submitRequestForm } from "@/features/business-settings/components/forms/submitRequestForm";
import {
  BUSINESS_DOCUMENT_RULES,
  BUSINESS_LIMITS,
  CURRENCY_OPTIONS,
} from "@/features/business-settings/requestConstants";
import {
  getProfileChanges,
  validateProfileRequest,
} from "@/features/business-settings/requestUtils";
import type {
  BusinessRequestFormProps,
  ProfileDetails,
  ProfileRequestValues,
} from "@/features/business-settings/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { downloadSupportDocument } from "@/features/support/utils";
import { isCurrencyCode } from "@/utils/currency.utils";
import { type FC } from "react";

const ID = "profile-request";

interface ProfileRequestFormProps extends BusinessRequestFormProps<ProfileRequestValues> {
  current: ProfileDetails & { legalName: string };
}

const ProfileRequestForm: FC<ProfileRequestFormProps> = ({
  initialValues,
  current,
  submitLabel,
  onSubmit,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<ProfileRequestValues>(initialValues, ID);
  const { values, errors, update } = form;
  const changes = getProfileChanges(current, values).filter(
    (row) => row.changed,
  );
  const nameChanged = changes.some(
    (row) => row.label === "Legal business name",
  );

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={submitLabel}
      submitIcon={<SendIcon className="size-4" />}
      footerNote={
        changes.length === 0
          ? "Edit a detail to continue"
          : `${changes.length} change${changes.length === 1 ? "" : "s"} · ARB replies within 3 days`
      }
      leaveTitle="Discard this profile update?"
      onSubmit={(allowNavigation) =>
        submitRequestForm(
          form,
          (v) => validateProfileRequest(v, current),
          onSubmit,
          onDone,
          allowNavigation,
        )
      }
    >
      <RecordCallout
        tone="info"
        title="Your profile stays as it is until ARB approves"
      >
        Buyers keep seeing the current details while ARB reviews the change.
      </RecordCallout>

      <RecordSectionCard title="Company details" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField
            id={`${ID}-legalName`}
            error={errors.legalName}
            className="sm:col-span-2"
          >
            <TextField
              label="Legal business name *"
              value={values.legalName}
              maxLength={160}
              disabled={form.busy}
              onChange={(event) => update("legalName", event.target.value)}
            />
          </RecordField>
          <RecordField
            id={`${ID}-registrationIdentifier`}
            error={errors.registrationIdentifier}
          >
            <TextField
              label="Registration identifier"
              value={values.registrationIdentifier}
              maxLength={80}
              placeholder="e.g. GSTIN or company number"
              disabled={form.busy}
              onChange={(event) =>
                update("registrationIdentifier", event.target.value)
              }
            />
          </RecordField>
          <RecordField id={`${ID}-currency`} error={errors.currency}>
            <SelectField
              label="Preferred currency"
              value={values.currency}
              options={CURRENCY_OPTIONS}
              disabled={form.busy}
              onChange={(value) => {
                if (isCurrencyCode(value)) update("currency", value);
              }}
            />
          </RecordField>
          <RecordField
            id={`${ID}-capability`}
            error={errors.capability}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="What you supply"
              rows={2}
              maxLength={240}
              showCount
              value={values.capability}
              disabled={form.busy}
              placeholder="e.g. Industrial fasteners and precision machined parts"
              onChange={(event) => update("capability", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Who ARB contacts" delay={2}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField id={`${ID}-contactName`} error={errors.contactName}>
            <TextField
              label="Primary contact *"
              value={values.contactName}
              maxLength={100}
              autoComplete="name"
              disabled={form.busy}
              onChange={(event) => update("contactName", event.target.value)}
            />
          </RecordField>
          <RecordField id={`${ID}-contactEmail`} error={errors.contactEmail}>
            <TextField
              label="Contact email *"
              type="email"
              value={values.contactEmail}
              maxLength={254}
              autoComplete="email"
              disabled={form.busy}
              onChange={(event) => update("contactEmail", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Why and proof" delay={3}>
        <div className="space-y-4">
          <RecordField id={`${ID}-reason`} error={errors.reason}>
            <TextAreaField
              label="Reason for the change *"
              rows={3}
              maxLength={BUSINESS_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. We moved our accounts team and have a new contact email."
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          {nameChanged && (
            <RecordCallout tone="warning" title="Legal name changes need proof">
              Attach the updated registration certificate. ARB also updates the
              name on your contracts.
            </RecordCallout>
          )}
          <RecordField
            id={`${ID}-documents`}
            error={errors.documents}
            hint="PDF or image, up to 3 files"
          >
            <AttachmentUploader
              label={
                nameChanged
                  ? "Supporting documents *"
                  : "Supporting documents (optional)"
              }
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

export default ProfileRequestForm;
