import { SendIcon } from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import CreditNoteFields from "@/features/returns/components/forms/CreditNoteFields";
import ReturnClaimSummary from "@/features/returns/components/ReturnClaimSummary";
import { returnsService } from "@/features/returns/returns.service";
import type {
  CreditNoteValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import { getClaimValue, validateCreditNote } from "@/features/returns/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

/** Resend after finance returned it, or switch from replacement to credit. */
const CreditNoteForm: FC<ReturnActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const switching = record.status === "replacement_pending";
  const previous = record.creditNote;
  const form = usePoActionForm<CreditNoteValues>(
    {
      number: "",
      date: getTodayIsoDate(),
      amount: (previous?.amount ?? getClaimValue(record)).toFixed(2),
      documents: [],
      note: previous?.note ?? "",
    },
    "credit",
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
      submitLabel={switching ? "Switch to credit note" : "Resend credit note"}
      submitIcon={<SendIcon className="size-4" />}
      footerNote="Use a new credit note number — rejected numbers can't be reused."
      leaveTitle="Discard this credit note?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateCreditNote(current, record),
          (current) =>
            returnsService.submitCreditNote(
              record.id,
              current,
              record.revision,
            ),
          () => {
            allowNavigation();
            onDone(
              switching
                ? "Switched to a credit note. The buyer won't expect a replacement now."
                : "New credit note sent to ARB finance.",
            );
          },
        )
      }
    >
      <ReturnClaimSummary record={record} />

      {switching ? (
        <RecordCallout
          tone="info"
          title="You're switching from replacement to credit note"
        >
          The buyer is told you won't ship the{" "}
          {formatQuantity(record.quantity, record.unit)}. This can't be undone.
        </RecordCallout>
      ) : (
        previous?.rejectionReason && (
          <RecordCallout
            tone="danger"
            title={`Finance returned ${previous.number}`}
          >
            {previous.rejectionReason}
          </RecordCallout>
        )
      )}

      <RecordSectionCard title="Credit note" delay={2}>
        <CreditNoteFields
          record={record}
          prefix="credit"
          values={values}
          errors={errors}
          busy={form.busy}
          onChange={update}
          onBusyChange={form.onBusyChange}
        />
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default CreditNoteForm;
