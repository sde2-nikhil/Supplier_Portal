import { ClockIcon } from "@/assets/icons/icons";
import RecordFacts from "@/components/record/RecordFacts";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import DatePicker from "@/components/ui/DatePicker";
import TextAreaField from "@/components/ui/TextAreaField";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { SHIPMENT_LIMITS } from "@/features/shipment/constants";
import {
  getShipmentVersion,
  shipmentsService,
} from "@/features/shipment/shipments.service";
import type {
  ReportDelayValues,
  ShipmentActionFormProps,
} from "@/features/shipment/types";
import { validateDelay } from "@/features/shipment/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const ReportDelayForm: FC<ShipmentActionFormProps> = ({
  view,
  onDone,
  onCancel,
  onReload,
}) => {
  const today = getTodayIsoDate();
  const form = usePoActionForm<ReportDelayValues>(
    { newArrival: "", reason: "" },
    "delay",
  );
  const { values, errors, update } = form;
  const late =
    values.newArrival !== "" && values.newArrival > view.po.deliveryDate;
  const minDate =
    view.shipment.plannedDispatchDate > today
      ? view.shipment.plannedDispatchDate
      : today;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Send new date"
      submitIcon={<ClockIcon className="size-4" />}
      footerNote="The buyer is notified and the PO shows the new date."
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateDelay(current, view),
          (current) =>
            shipmentsService.reportDelay(
              view.id,
              current,
              getShipmentVersion(view),
            ),
          () => {
            allowNavigation();
            onDone(
              `Delay reported. New arrival: ${formatDate(values.newArrival)}.`,
            );
          },
        )
      }
    >
      <RecordSectionCard title="Current plan">
        <RecordFacts
          items={[
            {
              label: "Expected arrival",
              value: formatDate(view.shipment.expectedArrivalDate),
            },
            {
              label: "PO delivery date",
              value: formatDate(view.po.deliveryDate),
            },
            {
              label: "Delays reported",
              value: view.logistics.delays.length || "None",
            },
          ]}
        />
      </RecordSectionCard>

      <RecordSectionCard title="New arrival" delay={1}>
        <div className="grid gap-4">
          <RecordField
            id="delay-newArrival"
            error={errors.newArrival}
            hint={
              late
                ? `After the PO delivery date — the buyer may ask for a delivery extension on ${view.po.id}.`
                : undefined
            }
          >
            <DatePicker
              label="New expected arrival *"
              value={values.newArrival}
              minDate={minDate}
              onChange={(value) => update("newArrival", value)}
            />
          </RecordField>
          <RecordField id="delay-reason" error={errors.reason}>
            <TextAreaField
              label="Reason *"
              rows={3}
              maxLength={SHIPMENT_LIMITS.maxReason}
              showCount
              placeholder="e.g. Vessel rolled over to the next sailing; port congestion at Yantian."
              value={values.reason}
              disabled={form.busy}
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ReportDelayForm;
