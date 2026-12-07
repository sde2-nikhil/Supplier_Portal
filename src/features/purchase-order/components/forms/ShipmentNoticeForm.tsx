import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import { TruckIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import {
  PO_DOCUMENT_RULES,
  PO_LIMITS,
  TRANSPORT_OPTIONS,
} from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoActionFormProps,
  PoShipmentValues,
} from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  downloadPoDocument,
  validateShipment,
} from "@/features/purchase-order/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

const ShipmentNoticeForm: FC<PoActionFormProps> = ({
  po,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const { remaining } = permissions.quantities;
  const replacement = po.replacedQuantity > 0 && !po.inspection;
  const form = usePoActionForm<PoShipmentValues>(
    {
      quantity: "",
      plannedDispatchDate: getTodayIsoDate(),
      expectedArrivalDate: "",
      transportMode: "road",
      carrier: "",
      trackingReference: "",
      packageCount: "1",
      note: "",
      documents: [],
    },
    "shipment",
  );
  const { values, errors, update } = form;
  const today = getTodayIsoDate();
  const late =
    values.expectedArrivalDate !== "" &&
    values.expectedArrivalDate > po.deliveryDate;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Submit shipment notice"
      submitIcon={<TruckIcon className="size-4" />}
      footerNote={`${formatQuantity(remaining, po.unit)} left to ship`}
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateShipment(current, remaining),
          (current) =>
            purchaseOrdersService.createShipment(po.id, current, po.status),
          () => {
            allowNavigation();
            onDone(
              `Shipment notice sent for ${formatQuantity(Number(values.quantity), po.unit)}. It also appears on the Shipments page.`,
            );
          },
        )
      }
    >
      <RecordSectionCard
        title={replacement ? "Replacement shipment" : "What you're shipping"}
        description={
          permissions.deliveryOverdue
            ? `Overdue since ${formatDate(po.deliveryDate)}. Shipping closes ${formatIstDateTime(permissions.shipWindowEnd)}.`
            : `Deliver by ${formatDate(po.deliveryDate)}. Partial shipments are allowed.`
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div id="shipment-quantity" className="scroll-mt-36">
            <TextField
              label={`Quantity (${po.unit}) *`}
              inputMode="numeric"
              value={values.quantity}
              error={errors.quantity}
              hint={`Up to ${formatQuantity(remaining, po.unit)}`}
              disabled={form.busy}
              onChange={(event) =>
                update("quantity", event.target.value.replace(/[^\d]/g, ""))
              }
              endAdornment={
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  disabled={form.busy}
                  onClick={() => update("quantity", String(remaining))}
                >
                  All
                </Button>
              }
            />
          </div>
          <div id="shipment-packageCount" className="scroll-mt-36">
            <TextField
              label="Packages *"
              inputMode="numeric"
              value={values.packageCount}
              error={errors.packageCount}
              disabled={form.busy}
              onChange={(event) =>
                update("packageCount", event.target.value.replace(/[^\d]/g, ""))
              }
            />
          </div>
          <RecordField
            id="shipment-plannedDispatchDate"
            error={errors.plannedDispatchDate}
          >
            <DatePicker
              label="Dispatch date *"
              value={values.plannedDispatchDate}
              minDate={today}
              onChange={(value) => update("plannedDispatchDate", value)}
            />
          </RecordField>
          <RecordField
            id="shipment-expectedArrivalDate"
            error={errors.expectedArrivalDate}
            hint={late ? "This arrives after the PO delivery date." : undefined}
          >
            <DatePicker
              label="Expected arrival *"
              value={values.expectedArrivalDate}
              minDate={values.plannedDispatchDate || today}
              onChange={(value) => update("expectedArrivalDate", value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Transport" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField id="shipment-transportMode" label="Mode">
            <FilterSelect
              value={values.transportMode}
              onChange={(value) => update("transportMode", value)}
              options={TRANSPORT_OPTIONS}
              label="Transport mode"
              isIcon={false}
              disabled={form.busy}
            />
          </RecordField>
          <div id="shipment-carrier" className="scroll-mt-36">
            <TextField
              label="Carrier or forwarder *"
              maxLength={PO_LIMITS.maxCarrier}
              value={values.carrier}
              error={errors.carrier}
              disabled={form.busy}
              onChange={(event) => update("carrier", event.target.value)}
            />
          </div>
          <div
            id="shipment-trackingReference"
            className="scroll-mt-36 sm:col-span-2"
          >
            <TextField
              label="Tracking / LR / AWB number"
              maxLength={PO_LIMITS.maxTracking}
              value={values.trackingReference}
              error={errors.trackingReference}
              disabled={form.busy}
              onChange={(event) =>
                update("trackingReference", event.target.value)
              }
            />
          </div>
          <RecordField
            id="shipment-note"
            error={errors.note}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Note (optional)"
              rows={2}
              maxLength={PO_LIMITS.maxNote}
              showCount
              value={values.note}
              disabled={form.busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Documents" delay={2}>
        <RecordField id="shipment-documents" error={errors.documents}>
          <AttachmentUploader
            label="Packing list or delivery challan *"
            value={values.documents}
            onChange={(files) => update("documents", files)}
            upload={purchaseOrdersService.uploadDocument}
            rules={PO_DOCUMENT_RULES}
            disabled={form.busy}
            onBusyChange={form.onBusyChange}
            onDownload={(file) => downloadPoDocument(po, file)}
          />
        </RecordField>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default ShipmentNoticeForm;
