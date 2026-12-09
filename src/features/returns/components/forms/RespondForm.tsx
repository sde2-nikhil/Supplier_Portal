import { ReceiptIcon, ReturnIcon, SendIcon } from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import CreditNoteFields from "@/features/returns/components/forms/CreditNoteFields";
import ReturnClaimSummary from "@/features/returns/components/ReturnClaimSummary";
import {
  DISPOSITION_OPTIONS,
  RESOLUTION_OPTIONS,
  RETURN_LIMITS,
} from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  RespondValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import {
  getClaimValue,
  hasGoodsAtBuyer,
  validateRespond,
} from "@/features/returns/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { type FC } from "react";

const RespondForm: FC<ReturnActionFormProps> = ({
  record,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const claim = getClaimValue(record);
  const goods = hasGoodsAtBuyer(record.reason);
  const form = usePoActionForm<RespondValues>(
    {
      resolution: "credit_note",
      disposition: "collect",
      number: "",
      date: getTodayIsoDate(),
      amount: claim.toFixed(2),
      documents: [],
      note: "",
    },
    "respond",
  );
  const { values, errors, update } = form;
  const credit = values.resolution === "credit_note";

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={credit ? "Send credit note" : "Confirm replacement"}
      submitIcon={
        credit ? (
          <SendIcon className="size-4" />
        ) : (
          <ReturnIcon className="size-4" />
        )
      }
      footerNote={
        permissions.responseOverdue ? (
          <span className="text-danger">
            Overdue since {formatDate(record.respondBy)} — respond now.
          </span>
        ) : (
          `Respond by ${formatDate(record.respondBy)}`
        )
      }
      leaveTitle="Discard your response?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateRespond(current, record),
          (current) =>
            returnsService.respond(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              credit
                ? "Credit note sent. ARB finance will review it — usually within 5 working days."
                : "Replacement confirmed. Book the dispatch when the goods are ready.",
            );
          },
        )
      }
    >
      <ReturnClaimSummary record={record} />

      {record.dispute?.outcome === "upheld" && (
        <RecordCallout
          tone="danger"
          title="Your dispute was rejected"
          meta="You can't dispute this claim again."
        >
          {record.dispute.buyerNote}
        </RecordCallout>
      )}

      <RecordSectionCard
        title="How do you want to settle?"
        description="You can switch from replacement to credit note later, but not the other way round."
        delay={1}
      >
        <RecordChoiceCards
          label="Resolution"
          hideLabel
          value={values.resolution}
          disabled={form.busy}
          onChange={(value) => update("resolution", value)}
          options={RESOLUTION_OPTIONS.map((option) => ({
            ...option,
            icon: option.value === "credit_note" ? ReceiptIcon : ReturnIcon,
            description:
              option.value === "credit_note"
                ? `${option.description} Up to ${formatCurrency(claim, record.currency)}.`
                : `${option.description} ${formatQuantity(record.quantity, record.unit)} to re-ship.`,
          }))}
        />

        <div key={values.resolution} className="animate-fade-up pt-6">
          {credit ? (
            <CreditNoteFields
              record={record}
              prefix="respond"
              values={values}
              errors={errors}
              busy={form.busy}
              onChange={(key, value) =>
                update(key, value as RespondValues[typeof key])
              }
              onBusyChange={form.onBusyChange}
            />
          ) : (
            <div className="space-y-5">
              <RecordCallout
                tone="info"
                title={`You'll ship ${formatQuantity(record.quantity, record.unit)} again`}
              >
                Next you'll post the dispatch details. The case closes once the
                buyer's stores receive the replacement.
              </RecordCallout>
              <RecordField id="respond-note" error={errors.note}>
                <TextAreaField
                  label="Message to the buyer (optional)"
                  rows={3}
                  maxLength={RETURN_LIMITS.maxNote}
                  showCount
                  value={values.note}
                  disabled={form.busy}
                  placeholder="e.g. Replacement units come from a fresh, re-inspected lot."
                  onChange={(event) => update("note", event.target.value)}
                />
              </RecordField>
            </div>
          )}
        </div>
      </RecordSectionCard>

      {goods && (
        <RecordSectionCard
          title="What happens to the rejected goods?"
          description="They're quarantined at the buyer's plant until you decide."
          delay={2}
        >
          <RecordChoiceCards
            label="Rejected goods"
            hideLabel
            columns={3}
            value={values.disposition}
            disabled={form.busy}
            onChange={(value) => update("disposition", value)}
            options={DISPOSITION_OPTIONS}
          />
        </RecordSectionCard>
      )}
    </RecordFormShell>
  );
};

export default RespondForm;
