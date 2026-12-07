import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import { ReceiptIcon } from "@/components/ui/icons";
import TextField from "@/components/ui/TextField";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoActionFormProps,
  PoInvoiceValues,
} from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  downloadPoDocument,
  getPoTotals,
  validateInvoice,
} from "@/features/purchase-order/utils";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

const InvoiceForm: FC<PoActionFormProps> = ({
  po,
  permissions,
  onDone,
  onCancel,
  onReload,
}) => {
  const max = permissions.billableAmount;
  const totals = getPoTotals(po, permissions.billableQuantity);
  const form = usePoActionForm<PoInvoiceValues>(
    { number: "", date: getTodayIsoDate(), amount: "", documents: [] },
    "invoice",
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
      submitLabel="Submit invoice"
      submitIcon={<ReceiptIcon className="size-4" />}
      footerNote={`Due by ${formatIstDateTime(permissions.invoiceDeadline)}`}
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) => validateInvoice(current, po, max),
          (current) =>
            purchaseOrdersService.submitInvoice(po.id, current, po.status),
          () => {
            allowNavigation();
            onDone("Invoice submitted. Finance will review it.");
          },
        )
      }
    >
      <RecordSectionCard
        title="Billable amount"
        description={`Based on GRN ${po.inspection?.grnNumber ?? ""}`}
      >
        <dl className="grid gap-2 text-sm tabular-nums sm:max-w-sm">
          <div className="flex justify-between gap-6">
            <dt className="text-secondary-text">Accepted quantity</dt>
            <dd>{formatQuantity(permissions.billableQuantity, po.unit)}</dd>
          </div>
          <div className="flex justify-between gap-6">
            <dt className="text-secondary-text">Subtotal</dt>
            <dd>{formatCurrency(totals.subtotal, po.currency)}</dd>
          </div>
          <div className="flex justify-between gap-6">
            <dt className="text-secondary-text">GST {po.taxRate}%</dt>
            <dd>{formatCurrency(totals.tax, po.currency)}</dd>
          </div>
          <div className="flex justify-between gap-6 border-t border-border pt-2 font-semibold text-foreground">
            <dt>Maximum invoice</dt>
            <dd>{formatCurrency(max, po.currency)}</dd>
          </div>
        </dl>
        {po.rejectedInvoiceNumbers.length > 0 && (
          <p className="mt-3 text-xs text-danger">
            Returned: {po.rejectedInvoiceNumbers.join(", ")}. Use a new invoice
            number.
          </p>
        )}
      </RecordSectionCard>

      <RecordSectionCard title="Invoice details" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div id="invoice-number" className="scroll-mt-36">
            <TextField
              label="Invoice number *"
              placeholder="e.g. VE/26-27/140"
              maxLength={30}
              value={values.number}
              error={errors.number}
              disabled={form.busy}
              onChange={(event) => update("number", event.target.value)}
            />
          </div>
          <RecordField id="invoice-date" error={errors.date}>
            <DatePicker
              label="Invoice date *"
              value={values.date}
              minDate={po.issuedAt.slice(0, 10)}
              maxDate={today}
              onChange={(value) => update("date", value)}
            />
          </RecordField>
          <div id="invoice-amount" className="scroll-mt-36 sm:col-span-2">
            <TextField
              label={`Invoice total incl. GST (${po.currency}) *`}
              inputMode="decimal"
              value={values.amount}
              error={errors.amount}
              disabled={form.busy}
              startAdornment={
                <span className="text-secondary-text">
                  {getCurrencySymbol(po.currency)}
                </span>
              }
              endAdornment={
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  disabled={form.busy}
                  onClick={() => update("amount", max.toFixed(2))}
                >
                  Use max
                </Button>
              }
              onChange={(event) =>
                update("amount", event.target.value.replace(/[^\d.]/g, ""))
              }
            />
          </div>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Tax invoice" delay={2}>
        <RecordField id="invoice-documents" error={errors.documents}>
          <AttachmentUploader
            label="Signed tax invoice (PDF) *"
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

export default InvoiceForm;
