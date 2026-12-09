import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import RecordFormShell from "@/components/record/RecordFormShell";
import InvoiceFields from "@/features/invoice/components/InvoiceFields";
import { invoicesService } from "@/features/invoice/invoices.service";
import type {
  InvoiceActionFormProps,
  InvoiceFormValues,
} from "@/features/invoice/types";
import { validateInvoiceForm } from "@/features/invoice/utils";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";
import { ReceiptIcon } from "@/assets/icons/icons";

const ResubmitInvoiceForm: FC<InvoiceActionFormProps> = ({
  view,
  permissions,
  usedNumbers,
  onDone,
  onCancel,
  onReload,
}) => {
  const { po, invoice } = view;
  const withdrawn = view.status === "withdrawn";
  const form = usePoActionForm<InvoiceFormValues>(
    {
      number: withdrawn ? invoice.number : "",
      date: getTodayIsoDate(),
      amount: String(invoice.amount),
      documents: [],
      note: "",
    },
    "resubmit",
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
      submitLabel="Re-issue invoice"
      submitIcon={<ReceiptIcon className="size-4" />}
      footerNote={`Due by ${formatIstDateTime(permissions.po.invoiceDeadline)}`}
      leaveTitle="Discard this invoice?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) =>
            validateInvoiceForm(current, po, permissions.po, usedNumbers),
          (current) => invoicesService.resubmitInvoice(view, current),
          () => {
            allowNavigation();
            onDone(
              `Invoice ${values.number.trim()} submitted. Finance will review it again.`,
            );
          },
        )
      }
    >
      <RecordSectionCard
        title={withdrawn ? "Withdrawn invoice" : "Returned invoice"}
        description={
          withdrawn
            ? undefined
            : "Fix what finance flagged. The returned number can't be reused."
        }
      >
        <RecordFacts
          items={[
            { label: "Number", value: invoice.number },
            { label: "Date", value: formatDate(invoice.date) },
            {
              label: "Amount",
              value: formatCurrency(invoice.amount, po.currency),
            },
            {
              label: withdrawn ? "Withdrawn" : "Reason",
              value: withdrawn
                ? invoice.withdrawnAt
                  ? formatIstDateTime(invoice.withdrawnAt)
                  : "—"
                : (invoice.rejectionReason ?? "Not given"),
              wide: !withdrawn,
            },
          ]}
        />
      </RecordSectionCard>

      <InvoiceFields
        po={po}
        permissions={permissions.po}
        values={values}
        errors={errors}
        busy={form.busy}
        idPrefix="resubmit"
        noteLabel="What did you change? (optional)"
        update={update}
        onBusyChange={form.onBusyChange}
        delay={1}
      />
    </RecordFormShell>
  );
};

export default ResubmitInvoiceForm;
