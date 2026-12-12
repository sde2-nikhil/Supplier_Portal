import AttachmentUploader from "@/components/common/AttachmentUploader";
import BackButton from "@/components/common/BackButton";
import CurrencyFilterSelect from "@/components/common/CurrencyFilterSelect";
import PageHeader from "@/components/common/PageHeader";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordPage from "@/components/record/RecordPage";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import { PlusIcon, WrenchIcon } from "@/assets/icons/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { APP_ROUTES } from "@/constants/routes";
import {
  PAYMENT_TERM_DAY_OPTIONS,
  PO_DOCUMENT_RULES,
  PO_LIMITS,
  PO_TAX_RATE_OPTIONS,
  PO_UNIT_OPTIONS,
} from "@/features/purchase-order/constants";
import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type { CreatePoValues } from "@/features/purchase-order/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import {
  getEmptyCreatePo,
  getPoTotals,
  parseInteger,
  parseMoney,
  validateCreatePo,
} from "@/features/purchase-order/utils";
import type { CurrencyCode } from "@/types/currency.utils.types";
import { CURRENCY_OPTIONS, getCurrencySymbol } from "@/utils/currency.utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatCurrency } from "@/utils/format.utils";
import { getPurchaseOrderDetailsPath } from "@/utils/routes";
import { useState, type FC } from "react";
import { useNavigate } from "react-router-dom";

const CreatePurchaseOrder: FC = () => {
  const navigate = useNavigate();
  const [initial] = useState(getEmptyCreatePo);
  const form = usePoActionForm<CreatePoValues>(initial, "create");
  const { values, errors, update } = form;
  const today = getTodayIsoDate();

  const quantity = parseInteger(values.quantity) ?? 0;
  const price = parseMoney(values.unitPrice) ?? 0;
  const total = getPoTotals({
    quantity,
    unitPrice: price,
    taxRate: Number(values.taxRate) || 0,
  }).total;

  return (
    <RecordPage narrow>
      <title>Create purchase order (demo) · Supplier Portal</title>

      <BackButton
        fallback={APP_ROUTES.purchaseOrders}
        label="Back to purchase orders"
      />

      <PageHeader
        eyebrow="Demo"
        title="Create purchase order"
        description="Simulate a buyer releasing a PO to try the full supplier flow."
      />

      <p className="flex animate-fade-up items-start gap-2 rounded-xl border border-dashed border-warning-border bg-warning-surface/40 px-4 py-3 text-sm text-foreground">
        <WrenchIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        In production, purchase orders come from the buyer's ERP. Data here
        lives in memory and resets on reload.
      </p>

      <RecordFormShell
        dirty={form.dirty}
        busy={form.busy}
        uploading={form.uploading}
        error={form.error}
        onCancel={() =>
          navigate(APP_ROUTES.purchaseOrders, { viewTransition: true })
        }
        submitLabel="Release PO"
        submitIcon={<PlusIcon className="size-4" />}
        footerNote={
          quantity > 0 && price > 0
            ? `Total incl. GST: ${formatCurrency(total, values.currency)}`
            : undefined
        }
        leaveTitle="Discard this purchase order?"
        onSubmit={(allowNavigation) =>
          form.submit(
            validateCreatePo,
            async (current) => {
              const po = await purchaseOrdersService.createOrder(current);
              allowNavigation();
              navigate(getPurchaseOrderDetailsPath(po.id), {
                replace: true,
                viewTransition: true,
                state: { notice: `${po.id} released. Review and accept it.` },
              });
            },
            () => undefined,
          )
        }
      >
        <RecordSectionCard title="Item">
          <div className="grid gap-4 sm:grid-cols-2">
            <div id="create-product" className="scroll-mt-36 sm:col-span-2">
              <TextField
                label="Product *"
                placeholder="e.g. Smart BMS 16S 100A"
                maxLength={PO_LIMITS.maxProduct}
                plainText
                value={values.product}
                error={errors.product}
                disabled={form.busy}
                onChange={(event) => update("product", event.target.value)}
              />
            </div>
            <div id="create-quantity" className="scroll-mt-36">
              <TextField
                label="Quantity *"
                inputMode="numeric"
                value={values.quantity}
                error={errors.quantity}
                disabled={form.busy}
                onChange={(event) =>
                  update("quantity", event.target.value.replace(/[^\d]/g, ""))
                }
              />
            </div>
            <RecordField id="create-unit" label="Unit">
              <FilterSelect
                value={values.unit}
                onChange={(value) => update("unit", value)}
                options={PO_UNIT_OPTIONS}
                label="Unit"
                isIcon={false}
                disabled={form.busy}
              />
            </RecordField>
            <RecordField id="create-currency" label="Currency">
              <CurrencyFilterSelect<CurrencyCode>
                value={values.currency}
                onChange={(value) => update("currency", value)}
                options={CURRENCY_OPTIONS}
                label="Currency"
                disabled={form.busy}
              />
            </RecordField>
            <div id="create-unitPrice" className="scroll-mt-36">
              <TextField
                label="Unit price *"
                inputMode="decimal"
                value={values.unitPrice}
                error={errors.unitPrice}
                disabled={form.busy}
                startAdornment={
                  <span className="text-secondary-text">
                    {getCurrencySymbol(values.currency)}
                  </span>
                }
                onChange={(event) =>
                  update("unitPrice", event.target.value.replace(/[^\d.]/g, ""))
                }
              />
            </div>
            <RecordField id="create-taxRate" label="GST">
              <FilterSelect
                value={values.taxRate}
                onChange={(value) => update("taxRate", value)}
                options={PO_TAX_RATE_OPTIONS}
                label="GST"
                isIcon={false}
                disabled={form.busy}
              />
            </RecordField>
          </div>
        </RecordSectionCard>

        <RecordSectionCard title="Buyer and delivery" delay={1}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div id="create-buyer" className="scroll-mt-36">
              <TextField
                label="Buyer *"
                maxLength={PO_LIMITS.maxBuyer}
                value={values.buyer}
                error={errors.buyer}
                disabled={form.busy}
                onChange={(event) => update("buyer", event.target.value)}
              />
            </div>
            <RecordField id="create-paymentTermDays" label="Payment terms">
              <FilterSelect
                value={values.paymentTermDays}
                onChange={(value) => update("paymentTermDays", value)}
                options={PAYMENT_TERM_DAY_OPTIONS}
                label="Payment terms"
                isIcon={false}
                disabled={form.busy}
              />
            </RecordField>
            <div
              id="create-deliveryDestination"
              className="scroll-mt-36 sm:col-span-2"
            >
              <TextField
                label="Delivery destination *"
                placeholder="e.g. ARB Plant 1, Chakan, Pune"
                maxLength={PO_LIMITS.maxDestination}
                value={values.deliveryDestination}
                error={errors.deliveryDestination}
                disabled={form.busy}
                onChange={(event) =>
                  update("deliveryDestination", event.target.value)
                }
              />
            </div>
            <RecordField id="create-respondBy" error={errors.respondBy}>
              <DatePicker
                label="Accept by * (6:00 PM IST)"
                value={values.respondBy}
                minDate={today}
                onChange={(value) => update("respondBy", value)}
              />
            </RecordField>
            <RecordField id="create-deliveryDate" error={errors.deliveryDate}>
              <DatePicker
                label="Delivery date *"
                value={values.deliveryDate}
                minDate={values.respondBy || today}
                onChange={(value) => update("deliveryDate", value)}
              />
            </RecordField>
            <RecordField
              id="create-buyerNotes"
              error={errors.buyerNotes}
              className="sm:col-span-2"
            >
              <TextAreaField
                label="Buyer notes"
                rows={3}
                maxLength={PO_LIMITS.maxNote}
                showCount
                value={values.buyerNotes}
                disabled={form.busy}
                onChange={(event) => update("buyerNotes", event.target.value)}
              />
            </RecordField>
          </div>
        </RecordSectionCard>

        <RecordSectionCard title="Buyer documents" delay={2}>
          <AttachmentUploader
            label="Attach the PO PDF or drawings"
            value={values.documents}
            onChange={(files) => update("documents", files)}
            upload={purchaseOrdersService.uploadDocument}
            rules={PO_DOCUMENT_RULES}
            disabled={form.busy}
            onBusyChange={form.onBusyChange}
          />
        </RecordSectionCard>
      </RecordFormShell>
    </RecordPage>
  );
};

export default CreatePurchaseOrder;
