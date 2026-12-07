import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Checkbox from "@/components/ui/Checkbox";
import DatePicker from "@/components/ui/DatePicker";
import { CheckMarkIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import {
  PO_DOCUMENT_RULES,
  PO_LIMITS,
} from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoAcceptanceValues,
  PoActionFormProps,
} from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  downloadPoDocument,
  getPoTotals,
  validateAcceptance,
} from "@/features/purchase-order/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { type FC } from "react";

const AcceptOrderForm: FC<PoActionFormProps> = ({
  po,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<PoAcceptanceValues>(
    {
      promisedDispatchDate: "",
      expectedArrivalDate: po.deliveryDate,
      note: "",
      documents: [],
      acceptedTerms: false,
    },
    "accept",
  );
  const { values, errors, update } = form;
  const today = getTodayIsoDate();

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel="Confirm acceptance"
      submitIcon={<CheckMarkIcon className="size-4" />}
      footerNote={`Respond by ${formatIstDateTime(permissions.respondDeadline)}`}
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateAcceptance(current, po),
          (current) =>
            purchaseOrdersService.acceptOrder(po.id, current, po.status),
          () => {
            allowNavigation();
            onDone(`${po.id} accepted. Create a shipment when you dispatch.`);
          },
        )
      }
    >
      <RecordSectionCard title="What you're accepting">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-secondary-text">Quantity</dt>
            <dd className="mt-1 font-medium">
              {formatQuantity(po.quantity, po.unit)}
            </dd>
          </div>
          <div>
            <dt className="text-secondary-text">Total incl. GST</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {formatCurrency(getPoTotals(po).total, po.currency)}
            </dd>
          </div>
          <div>
            <dt className="text-secondary-text">Required delivery</dt>
            <dd className="mt-1 font-medium">{formatDate(po.deliveryDate)}</dd>
          </div>
        </dl>
      </RecordSectionCard>

      <RecordSectionCard title="Your delivery commitment" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField
            id="accept-promisedDispatchDate"
            error={errors.promisedDispatchDate}
          >
            <DatePicker
              label="Promised dispatch date *"
              value={values.promisedDispatchDate}
              minDate={today}
              maxDate={po.deliveryDate}
              onChange={(value) => update("promisedDispatchDate", value)}
            />
          </RecordField>
          <RecordField
            id="accept-expectedArrivalDate"
            error={errors.expectedArrivalDate}
            hint="Must be on or before the required delivery date."
          >
            <DatePicker
              label="Expected arrival date *"
              value={values.expectedArrivalDate}
              minDate={values.promisedDispatchDate || today}
              onChange={(value) => update("expectedArrivalDate", value)}
            />
          </RecordField>
          <RecordField
            id="accept-note"
            error={errors.note}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Note to the buyer (optional)"
              rows={3}
              maxLength={PO_LIMITS.maxNote}
              showCount
              value={values.note}
              disabled={form.busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Proforma invoice or sales order" delay={2}>
        <AttachmentUploader
          label="Attach your order confirmation (optional)"
          value={values.documents}
          onChange={(files) => update("documents", files)}
          upload={purchaseOrdersService.uploadDocument}
          rules={PO_DOCUMENT_RULES}
          disabled={form.busy}
          onBusyChange={form.onBusyChange}
          onDownload={(file) => downloadPoDocument(po, file)}
        />
        <RecordField
          id="accept-acceptedTerms"
          error={errors.acceptedTerms}
          className="mt-5"
        >
          <Checkbox
            checked={values.acceptedTerms}
            disabled={form.busy}
            onChange={(event) => update("acceptedTerms", event.target.checked)}
            label={`I accept revision ${po.revision} of this order, its quantities, price and terms.`}
          />
        </RecordField>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default AcceptOrderForm;
