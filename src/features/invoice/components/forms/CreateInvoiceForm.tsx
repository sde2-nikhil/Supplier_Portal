import { ReceiptIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import RecordFacts from "@/components/record/RecordFacts";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Alert from "@/components/ui/Alert";
import FilterSelect from "@/components/ui/FilterSelect";
import InvoiceFields from "@/features/invoice/components/InvoiceFields";
import { invoicesService } from "@/features/invoice/invoices.service";
import type {
  CreateInvoiceValues,
  InvoiceFormValues,
  InvoiceOrderOption,
  InvoiceView,
} from "@/features/invoice/types";
import { validateInvoiceForm } from "@/features/invoice/utils";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

interface CreateInvoiceFormProps {
  options: readonly InvoiceOrderOption[];
  usedNumbers: ReadonlyMap<string, string>;
  initialPoId: string;
  onCreated: (view: InvoiceView) => void;
  onCancel: () => void;
  onReload: () => void;
  onOrderChange: (poId: string) => void;
}

const CreateInvoiceForm: FC<CreateInvoiceFormProps> = ({
  options,
  usedNumbers,
  initialPoId,
  onCreated,
  onCancel,
  onReload,
  onOrderChange,
}) => {
  const form = usePoActionForm<CreateInvoiceValues>(
    {
      purchaseOrderId: initialPoId,
      number: "",
      date: getTodayIsoDate(),
      amount: "",
      documents: [],
      note: "",
    },
    "invoice",
  );
  const { values, errors, update } = form;
  const selected = options.find(
    (option) => option.po.id === values.purchaseOrderId,
  );
  const po = selected?.po;
  const permissions = selected?.permissions;

  const orderOptions = [
    { value: "", label: "Choose a purchase order" },
    ...options.map(({ po: order, permissions: p }) => ({
      value: order.id,
      label: `${order.id} · ${order.product} · ${formatCurrency(p.billableAmount, order.currency)}`,
    })),
  ];

  const changeOrder = (poId: string) => {
    update("purchaseOrderId", poId);
    if (values.amount) update("amount", "");
    onOrderChange(poId);
  };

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
      submitDisabled={!!permissions && !permissions.canSubmitInvoice}
      footerNote={
        permissions?.invoiceDeadline
          ? `Due by ${formatIstDateTime(permissions.invoiceDeadline)}`
          : "Choose a purchase order to start"
      }
      leaveTitle="Discard this invoice?"
      onSubmit={(allowNavigation) =>
        form.submit(
          (current) =>
            po && permissions
              ? validateInvoiceForm(current, po, permissions, usedNumbers)
              : {
                  purchaseOrderId: "Choose the purchase order you're billing.",
                },
          async (current) => {
            const view = await invoicesService.createInvoice(
              current,
              po!.status,
            );
            allowNavigation();
            onCreated(view);
          },
          () => undefined,
        )
      }
    >
      <RecordSectionCard
        title="Purchase order"
        description="Only orders whose quality check is done and that still need an invoice are listed."
      >
        <RecordField
          id="invoice-purchaseOrderId"
          error={errors.purchaseOrderId}
        >
          <FilterSelect
            value={values.purchaseOrderId}
            onChange={changeOrder}
            options={orderOptions}
            label="Purchase order"
            isIcon={false}
            disabled={form.busy}
          />
        </RecordField>

        <AnimatedHeight open={!!po}>
          {po && permissions && (
            <div key={po.id} className="animate-fade-up pt-4">
              <RecordFacts
                items={[
                  { label: "Buyer", value: po.buyer },
                  { label: "Payment terms", value: po.paymentTerms },
                  {
                    label: "Invoice by",
                    value: (
                      <span
                        className={
                          permissions.invoiceDeadlinePassed
                            ? "text-danger"
                            : undefined
                        }
                      >
                        {formatIstDateTime(permissions.invoiceDeadline)}
                      </span>
                    ),
                  },
                ]}
              />
              {!permissions.canSubmitInvoice && (
                <Alert className="mt-4">
                  {permissions.invoiceDeadlinePassed
                    ? "The invoice window has closed. Ask the buyer's finance team to reopen it."
                    : permissions.needsRejectionDecision
                      ? "Choose a replacement or credit note for the rejected goods on the purchase order first."
                      : (permissions.lockedReason ??
                        "This order can't be invoiced right now.")}
                </Alert>
              )}
            </div>
          )}
        </AnimatedHeight>
      </RecordSectionCard>

      <AnimatedHeight open={!!po}>
        {po && permissions && (
          <div key={po.id} className="space-y-6">
            <InvoiceFields
              po={po}
              permissions={permissions}
              values={values}
              errors={errors}
              busy={form.busy}
              idPrefix="invoice"
              update={<K extends keyof InvoiceFormValues>(
                key: K,
                value: InvoiceFormValues[K],
              ) => update(key, value as CreateInvoiceValues[K])}
              onBusyChange={form.onBusyChange}
              delay={1}
            />
          </div>
        )}
      </AnimatedHeight>
    </RecordFormShell>
  );
};

export default CreateInvoiceForm;
