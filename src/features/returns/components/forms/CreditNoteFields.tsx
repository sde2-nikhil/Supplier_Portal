import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordField from "@/components/record/RecordField";
import DatePicker from "@/components/ui/DatePicker";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import type { FieldErrors } from "@/features/purchase-order/types";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { parseMoney } from "@/features/purchase-order/utils";
import { RETURN_LIMITS } from "@/features/returns/constants";
import { returnsService } from "@/features/returns/returns.service";
import type { CreditNoteValues, ReturnCase } from "@/features/returns/types";
import {
  downloadReturnDocument,
  getClaimValue,
} from "@/features/returns/utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

interface CreditNoteFieldsProps {
  record: ReturnCase;
  prefix: string;
  values: CreditNoteValues;
  errors: FieldErrors<CreditNoteValues>;
  busy: boolean;
  onChange: <K extends keyof CreditNoteValues>(
    key: K,
    value: CreditNoteValues[K],
  ) => void;
  onBusyChange: (busy: boolean) => void;
}

const CreditNoteFields: FC<CreditNoteFieldsProps> = ({
  record,
  prefix,
  values,
  errors,
  busy,
  onChange,
  onBusyChange,
}) => {
  const claim = getClaimValue(record);
  const amount = parseMoney(values.amount);
  const partial = amount !== null && amount > 0 && amount < claim - 0.005;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <RecordField id={`${prefix}-number`} error={errors.number}>
        <TextField
          label="Credit note number *"
          placeholder="e.g. CN/26-27/032"
          maxLength={RETURN_LIMITS.maxCreditNumber}
          autoComplete="off"
          value={values.number}
          disabled={busy}
          onChange={(event) => onChange("number", event.target.value)}
        />
      </RecordField>

      <RecordField id={`${prefix}-date`} error={errors.date}>
        <DatePicker
          label="Credit note date *"
          value={values.date}
          minDate={record.raisedAt.slice(0, 10)}
          maxDate={getTodayIsoDate()}
          onChange={(value) => onChange("date", value)}
        />
      </RecordField>

      <RecordField
        id={`${prefix}-amount`}
        error={errors.amount}
        hint={
          partial
            ? `Partial credit — ${formatCurrency(claim - amount!, record.currency)} short of the claim. Explain why in the note, or finance may return it.`
            : `Claim value incl. ${record.taxRate}% tax: ${formatCurrency(claim, record.currency)}`
        }
        className="sm:col-span-2"
      >
        <TextField
          label={`Credit amount (${record.currency}) *`}
          inputMode="decimal"
          placeholder="0.00"
          value={values.amount}
          disabled={busy}
          startAdornment={
            <span className="text-sm text-secondary-text">
              {getCurrencySymbol(record.currency)}
            </span>
          }
          endAdornment={
            amount !== claim && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onChange("amount", claim.toFixed(2))}
                className="rounded px-2 text-xs font-medium text-foreground underline underline-offset-2 hover:opacity-80"
              >
                Use full claim
              </button>
            )
          }
          onChange={(event) => onChange("amount", event.target.value)}
        />
      </RecordField>

      <RecordField
        id={`${prefix}-documents`}
        error={errors.documents}
        className="sm:col-span-2"
      >
        <AttachmentUploader
          label="Signed credit note *"
          value={values.documents}
          onChange={(files) => onChange("documents", files)}
          upload={returnsService.uploadDocument}
          rules={PO_DOCUMENT_RULES}
          disabled={busy}
          onBusyChange={onBusyChange}
          onDownload={(file) => downloadReturnDocument(record, file)}
        />
      </RecordField>

      <RecordField
        id={`${prefix}-note`}
        error={errors.note}
        className="sm:col-span-2"
      >
        <TextAreaField
          label="Note for finance (optional)"
          rows={2}
          maxLength={RETURN_LIMITS.maxNote}
          showCount
          value={values.note}
          disabled={busy}
          placeholder="e.g. Please offset against invoice INV/26-27/118."
          onChange={(event) => onChange("note", event.target.value)}
        />
      </RecordField>
    </div>
  );
};

export default CreditNoteFields;
