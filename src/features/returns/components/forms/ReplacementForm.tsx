import { TruckIcon } from "@/assets/icons/icons";
import RecordFacts from "@/components/record/RecordFacts";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { TRANSPORT_OPTIONS } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { RETURN_LIMITS } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type {
  ReplacementValues,
  ReturnActionFormProps,
} from "@/features/returns/types";
import {
  addDays,
  dispositionLabel,
  hasGoodsAtBuyer,
  validateReplacement,
} from "@/features/returns/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

const ReplacementForm: FC<ReturnActionFormProps> = ({
  record,
  onDone,
  onCancel,
  onReload,
}) => {
  const today = getTodayIsoDate();
  const form = usePoActionForm<ReplacementValues>(
    {
      transportMode: "road",
      carrier: "",
      trackingReference: "",
      dispatchDate: today,
      expectedArrivalDate: addDays(today, 4),
      note: "",
    },
    "replacement",
  );
  const { values, errors, update } = form;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Ship replacement"
      submitIcon={<TruckIcon className="size-4" />}
      footerNote={`${formatQuantity(record.quantity, record.unit)} to ${record.buyer}`}
      leaveTitle="Discard this dispatch?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateReplacement(current),
          (current) =>
            returnsService.shipReplacement(record.id, current, record.revision),
          () => {
            allowNavigation();
            onDone(
              "Replacement shipped. The case closes once the buyer receives it.",
            );
          },
        )
      }
    >
      <RecordSectionCard title="What you're shipping">
        <RecordFacts
          items={[
            { label: "Product", value: record.product },
            {
              label: "Quantity",
              value: formatQuantity(record.quantity, record.unit),
            },
            { label: "Against", value: record.purchaseOrderId },
            {
              label: "Rejected goods",
              value: hasGoodsAtBuyer(record.reason)
                ? dispositionLabel(record.response?.disposition)
                : "None (short shipment)",
            },
          ]}
        />
      </RecordSectionCard>

      <RecordSectionCard title="Dispatch" delay={1}>
        <div className="grid gap-5 sm:grid-cols-2">
          <RecordField id="replacement-transportMode">
            <FilterSelect
              label="Transport *"
              value={values.transportMode}
              onChange={(value) => update("transportMode", value)}
              options={TRANSPORT_OPTIONS}
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>
          <RecordField id="replacement-carrier" error={errors.carrier}>
            <TextField
              label="Carrier *"
              placeholder="e.g. Safexpress"
              maxLength={RETURN_LIMITS.maxCarrier}
              value={values.carrier}
              disabled={form.busy}
              onChange={(event) => update("carrier", event.target.value)}
            />
          </RecordField>
          <RecordField
            id="replacement-trackingReference"
            error={errors.trackingReference}
            className="sm:col-span-2"
          >
            <TextField
              label="LR / AWB / tracking number *"
              maxLength={RETURN_LIMITS.maxTracking}
              autoComplete="off"
              value={values.trackingReference}
              disabled={form.busy}
              onChange={(event) =>
                update("trackingReference", event.target.value)
              }
            />
          </RecordField>
          <RecordField
            id="replacement-dispatchDate"
            error={errors.dispatchDate}
          >
            <DatePicker
              label="Dispatch date *"
              value={values.dispatchDate}
              minDate={today}
              maxDate={addDays(today, 30)}
              onChange={(value) => update("dispatchDate", value)}
            />
          </RecordField>
          <RecordField
            id="replacement-expectedArrivalDate"
            error={errors.expectedArrivalDate}
          >
            <DatePicker
              label="Expected arrival *"
              value={values.expectedArrivalDate}
              minDate={values.dispatchDate || today}
              onChange={(value) => update("expectedArrivalDate", value)}
            />
          </RecordField>
          <RecordField
            id="replacement-note"
            error={errors.note}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Note for stores (optional)"
              rows={2}
              maxLength={RETURN_LIMITS.maxNote}
              showCount
              value={values.note}
              disabled={form.busy}
              placeholder="e.g. Marked 'REPLACEMENT RET-2026-0009' on every carton."
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReplacementForm;
