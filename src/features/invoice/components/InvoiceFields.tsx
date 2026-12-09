import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { INVOICE_NOTE_MAX } from "@/features/invoice/constants";
import { invoicesService } from "@/features/invoice/invoices.service";
import type { InvoiceFormValues } from "@/features/invoice/types";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import type {
  FieldErrors,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { getPoTotals } from "@/features/purchase-order/utils";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { downloadFile } from "@/utils/download.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { type FC } from "react";

interface InvoiceFieldsProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  values: InvoiceFormValues;
  errors: FieldErrors<InvoiceFormValues>;
  busy: boolean;
  idPrefix: string;
  noteLabel?: string;
  update: <K extends keyof InvoiceFormValues>(
    key: K,
    value: InvoiceFormValues[K],
  ) => void;
  onBusyChange: (busy: boolean) => void;
  delay?: number;
}

const InvoiceFields: FC<InvoiceFieldsProps> = ({
  po,
  permissions,
  values,
  errors,
  busy,
  idPrefix,
  noteLabel = "Note to finance (optional)",
  update,
  onBusyChange,
  delay = 0,
}) => {
  const max = permissions.billableAmount;
  const totals = getPoTotals(po, permissions.billableQuantity);
  const today = getTodayIsoDate();
  const id = (key: keyof InvoiceFormValues) => `${idPrefix}-${key}`;

  return (
    <>
      <RecordSectionCard
        title="Billable amount"
        description={`Based on GRN ${po.inspection?.grnNumber ?? "—"}${po.inspection?.resolution === "credit_note" ? " · credit note for rejected goods" : ""}`}
        delay={delay}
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
            Already used: {po.rejectedInvoiceNumbers.join(", ")}. Use a new
            invoice number.
          </p>
        )}
      </RecordSectionCard>

      <RecordSectionCard title="Invoice details" delay={delay + 1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div id={id("number")} className="scroll-mt-36">
            <TextField
              label="Invoice number *"
              placeholder="e.g. VE/26-27/140"
              maxLength={30}
              value={values.number}
              error={errors.number}
              disabled={busy}
              onChange={(event) => update("number", event.target.value)}
            />
          </div>
          <RecordField id={id("date")} error={errors.date}>
            <DatePicker
              label="Invoice date *"
              value={values.date}
              minDate={po.issuedAt.slice(0, 10)}
              maxDate={today}
              onChange={(value) => update("date", value)}
            />
          </RecordField>
          <div id={id("amount")} className="scroll-mt-36 sm:col-span-2">
            <TextField
              label={`Invoice total incl. GST (${po.currency}) *`}
              inputMode="decimal"
              value={values.amount}
              error={errors.amount}
              disabled={busy}
              startAdornment={
                <span className="text-secondary-text">
                  {getCurrencySymbol(po.currency)}
                </span>
              }
              endAdornment={
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  disabled={busy}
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

      <RecordSectionCard title="Tax invoice" delay={delay + 2}>
        <div className="space-y-5">
          <RecordField id={id("documents")} error={errors.documents}>
            <AttachmentUploader
              label="Signed tax invoice (PDF) *"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={invoicesService.uploadDocument}
              rules={PO_DOCUMENT_RULES}
              disabled={busy}
              onBusyChange={onBusyChange}
              onDownload={(file) =>
                file.file ? downloadFile(file.file, file.name) : false
              }
            />
          </RecordField>
          <RecordField id={id("note")} error={errors.note}>
            <TextAreaField
              label={noteLabel}
              rows={2}
              maxLength={INVOICE_NOTE_MAX}
              showCount
              value={values.note}
              disabled={busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </>
  );
};

export default InvoiceFields;
