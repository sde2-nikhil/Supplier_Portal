import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import {
  BUSINESS_LIMITS,
  MEMBER_STATUS_OPTIONS,
  ROLE_DESCRIPTIONS,
  ROLE_OPTIONS,
} from "@/features/business-settings/requestConstants";
import { validateMemberAccess } from "@/features/business-settings/requestUtils";
import type {
  MemberAccessValues,
  TeamMember,
  TeamRole,
} from "@/features/business-settings/types";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { useState, type FC } from "react";

const ID = "member-access";

const ROLE_CHOICES = ROLE_OPTIONS.map((option) => ({
  ...option,
  description: ROLE_DESCRIPTIONS[option.value],
}));

const isTeamRole = (value: string): value is TeamRole =>
  ROLE_OPTIONS.some((option) => option.value === value);

interface MemberAccessFormProps {
  member: TeamMember;
  onSaved: (member: TeamMember, notice: string) => void;
  onStale: () => void;
}

const MemberAccessForm: FC<MemberAccessFormProps> = ({
  member,
  onSaved,
  onStale,
}) => {
  const form = usePoActionForm<MemberAccessValues>(
    {
      // Roles like "Supplier administrator" aren't assignable here.
      role: isTeamRole(member.role) ? member.role : "Read only member",
      status: member.status,
      note: "",
    },
    ID,
  );
  const { values, errors, update } = form;
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const noteRequired =
    values.status !== "active" && values.status !== member.status;

  const save = () =>
    form.submit(
      (v) => validateMemberAccess(v, member),
      async (v) => {
        try {
          const saved = await businessRequestsService.updateMember(
            member.id,
            v,
            member.revision,
          );
          onSaved(
            saved,
            v.status === "revoked"
              ? `${member.name}'s access was revoked.`
              : v.status === "suspended" && member.status !== "suspended"
                ? `${member.name} is suspended and can't sign in.`
                : v.status === "active" && member.status === "suspended"
                  ? `${member.name}'s access is restored.`
                  : `${member.name}'s role was updated.`,
          );
        } catch (caught) {
          setConfirmRevoke(false);
          if (caught instanceof PoServiceError && caught.code === "stale")
            onStale();
          throw caught;
        }
      },
      () => setConfirmRevoke(false),
    );

  return (
    <RecordSectionCard
      title="Role and access"
      description="Changes apply straight away — no ARB review needed."
      delay={1}
    >
      <form
        noValidate
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (values.status === "revoked") {
            const fieldErrors = validateMemberAccess(values, member);
            if (Object.keys(fieldErrors).length === 0) {
              setConfirmRevoke(true);
              return;
            }
          }
          void save();
        }}
      >
        {form.error && (
          <Alert className="animate-fade-up">{form.error.message}</Alert>
        )}

        <RecordField id={`${ID}-role`} label="Role" error={errors.role}>
          <RecordChoiceCards
            label="Role"
            hideLabel
            value={values.role}
            options={ROLE_CHOICES}
            disabled={form.busy}
            onChange={(value) => update("role", value)}
          />
        </RecordField>

        <RecordField id={`${ID}-status`} label="Access">
          <RecordChoiceCards
            label="Access"
            hideLabel
            columns={3}
            value={values.status}
            options={MEMBER_STATUS_OPTIONS}
            disabled={form.busy}
            onChange={(value) => update("status", value)}
          />
        </RecordField>

        {values.status === "revoked" && member.status !== "revoked" && (
          <RecordCallout tone="danger" title="Revoking can't be undone">
            {member.name} loses access immediately. To work with them again
            you'll need to send a new invitation.
          </RecordCallout>
        )}

        {(noteRequired || values.note) && (
          <RecordField id={`${ID}-note`} error={errors.note}>
            <TextAreaField
              label={
                noteRequired
                  ? "Note for the audit log *"
                  : "Note for the audit log"
              }
              rows={2}
              maxLength={BUSINESS_LIMITS.maxNote}
              showCount
              value={values.note}
              disabled={form.busy}
              placeholder="e.g. Left the company on 30 November."
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            disabled={!form.dirty || form.busy}
            onClick={() => {
              update(
                "role",
                isTeamRole(member.role) ? member.role : "Read only member",
              );
              update("status", member.status);
              update("note", "");
            }}
          >
            Reset
          </Button>
          <Button
            type="submit"
            loading={form.busy && !confirmRevoke}
            disabled={!form.dirty}
          >
            Save changes
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmRevoke}
        title={`Revoke ${member.name}'s access?`}
        description="They are signed out straight away and can't be restored. You can invite them again later."
        confirmLabel="Revoke access"
        cancelLabel="Keep access"
        tone="danger"
        loading={form.busy}
        onCancel={() => {
          if (!form.busy) setConfirmRevoke(false);
        }}
        onConfirm={() => void save()}
      />
    </RecordSectionCard>
  );
};

export default MemberAccessForm;
