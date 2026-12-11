import { SendIcon } from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { submitRequestForm } from "@/features/business-settings/components/forms/submitRequestForm";
import {
  BUSINESS_LIMITS,
  ROLE_DESCRIPTIONS,
  ROLE_OPTIONS,
} from "@/features/business-settings/requestConstants";
import { validateInviteRequest } from "@/features/business-settings/requestUtils";
import type {
  BusinessRequest,
  BusinessRequestFormProps,
  InviteRequestValues,
  TeamMember,
} from "@/features/business-settings/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { type FC } from "react";

const ID = "invite-request";

const ROLE_CHOICES = ROLE_OPTIONS.map((option) => ({
  ...option,
  description: ROLE_DESCRIPTIONS[option.value],
}));

interface InviteMemberFormProps extends BusinessRequestFormProps<InviteRequestValues> {
  companyName: string;
  members: readonly TeamMember[];
  pendingInvites: readonly BusinessRequest[];
}

const InviteMemberForm: FC<InviteMemberFormProps> = ({
  initialValues,
  companyName,
  members,
  pendingInvites,
  submitLabel,
  onSubmit,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<InviteRequestValues>(initialValues, ID);
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={submitLabel}
      submitIcon={<SendIcon className="size-4" />}
      footerNote={`Link valid for ${BUSINESS_LIMITS.inviteDays} days`}
      leaveTitle="Discard this invitation?"
      onSubmit={(allowNavigation) =>
        submitRequestForm(
          form,
          (v) => validateInviteRequest(v, members, pendingInvites),
          onSubmit,
          onDone,
          allowNavigation,
        )
      }
    >
      <RecordCallout
        tone="info"
        title={`Access applies only to ${companyName}`}
      >
        Demo only — no email is sent. Use the demo panel on the invitation to
        accept or decline it.
      </RecordCallout>

      <RecordSectionCard title="Who are you inviting?" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField id={`${ID}-name`} error={errors.name}>
            <TextField
              label="Full name *"
              value={values.name}
              maxLength={BUSINESS_LIMITS.maxName}
              autoComplete="off"
              disabled={form.busy}
              onChange={(event) => update("name", event.target.value)}
            />
          </RecordField>
          <RecordField id={`${ID}-email`} error={errors.email}>
            <TextField
              label="Work email *"
              type="email"
              value={values.email}
              maxLength={BUSINESS_LIMITS.maxEmail}
              placeholder="colleague@company.com"
              autoComplete="off"
              disabled={form.busy}
              onChange={(event) => update("email", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard
        title="What can they do?"
        description="You can change the role later from Team members."
        delay={2}
      >
        <RecordField id={`${ID}-role`} error={errors.role}>
          <RecordChoiceCards
            label="Role"
            hideLabel
            value={values.role}
            options={ROLE_CHOICES}
            disabled={form.busy}
            onChange={(value) => update("role", value)}
          />
        </RecordField>
      </RecordSectionCard>

      <RecordSectionCard title="Personal note (optional)" delay={3}>
        <RecordField id={`${ID}-message`} error={errors.message}>
          <TextAreaField
            label="Message in the invitation"
            rows={2}
            maxLength={BUSINESS_LIMITS.maxInviteMessage}
            showCount
            value={values.message}
            disabled={form.busy}
            onChange={(event) => update("message", event.target.value)}
          />
        </RecordField>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default InviteMemberForm;
