import AttachmentUploader from "@/components/common/AttachmentUploader";
import BackButton from "@/components/common/BackButton";
import CurrencyFilterSelect from "@/components/common/CurrencyFilterSelect";
import PageHeader from "@/components/common/PageHeader";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import { PlusIcon, WrenchIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { APP_ROUTES } from "@/constants/routes";
import {
  CREATE_RFQ_LIMITS,
  RFQ_ATTACHMENT_RULES,
  RFQ_CATEGORY_OPTIONS,
  RFQ_UNIT_OPTIONS,
} from "@/features/rfq/constants";
import { rfqService } from "@/features/rfq/rfq.service";
import type { CreateRfqValues, FieldErrors } from "@/features/rfq/types";
import { getEmptyCreateRfq, validateCreateRfq } from "@/features/rfq/utils";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import type { CurrencyCode } from "@/types/currency.utils.types";
import { cn } from "@/utils/cn";
import { CURRENCY_OPTIONS } from "@/utils/currency.utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { getRfqDetailsPath } from "@/utils/routes";
import {
  useCallback,
  useState,
  type FC,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { useNavigate } from "react-router-dom";

const Field: FC<{
  id: string;
  label?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}> = ({ id, label, error, children, className }) => (
  <div id={id} className={cn("min-w-0 scroll-mt-36", className)}>
    {label && (
      <p className="mb-1.5 text-sm font-medium text-foreground">{label}</p>
    )}
    {children}
    {error && <p className="mt-1 text-xs text-danger">{error}</p>}
  </div>
);

const CreateRfq: FC = () => {
  const navigate = useNavigate();
  const [initial] = useState(getEmptyCreateRfq);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<CreateRfqValues>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const handleBusyChange = useCallback(
    (value: boolean) => setUploading(value),
    [],
  );

  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const guard = useUnsavedChangesGuard(dirty && !busy);

  const update = <K extends keyof CreateRfqValues>(
    key: K,
    value: CreateRfqValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      current[key] ? { ...current, [key]: undefined } : current,
    );
    setFormError("");
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (uploading) {
      setFormError("Wait for attachments to finish uploading.");
      return;
    }

    const fieldErrors = validateCreateRfq(values);
    setErrors(fieldErrors);
    const firstKey = Object.keys(fieldErrors).find(
      (key) => fieldErrors[key as keyof CreateRfqValues],
    );
    if (firstKey) {
      const el = document.getElementById(`create-${firstKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLElement>("input, textarea, button")?.focus({
        preventScroll: true,
      });
      return;
    }

    setBusy(true);
    try {
      const rfq = await rfqService.createRfq(values);
      guard.allowNavigation();
      navigate(getRfqDetailsPath(rfq.id), {
        replace: true,
        viewTransition: true,
        state: {
          notice: `${rfq.id} created. You can now prepare a quotation.`,
        },
      });
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : "The RFQ couldn't be created. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn("rfq-page mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>Create RFQ (demo) · Supplier Portal</title>

      <BackButton fallback={APP_ROUTES.rfqs} label="Back to RFQs" />

      <PageHeader
        eyebrow="Demo"
        title="Create RFQ"
        description="Simulate a buyer request to try the full quotation flow."
      />

      <p className="flex animate-fade-up items-start gap-2 rounded-xl border border-dashed border-warning-border bg-warning-surface/40 px-4 py-3 text-sm text-foreground">
        <WrenchIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        In production, RFQs are created by the buyer. Data here is stored in
        memory and resets on reload.
      </p>

      {formError && <Alert>{formError}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="animate-fade-up rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-semibold text-foreground">What is needed</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div id="create-requirement" className="scroll-mt-36 sm:col-span-2">
              <TextField
                label="Requirement title *"
                placeholder="e.g. Smart BMS for 48V battery packs"
                maxLength={CREATE_RFQ_LIMITS.maxRequirement}
                value={values.requirement}
                error={errors.requirement}
                disabled={busy}
                onChange={(event) => update("requirement", event.target.value)}
              />
            </div>
            <div id="create-productName" className="scroll-mt-36">
              <TextField
                label="Product / part name"
                maxLength={CREATE_RFQ_LIMITS.maxProductName}
                value={values.productName}
                error={errors.productName}
                disabled={busy}
                onChange={(event) => update("productName", event.target.value)}
              />
            </div>
            <Field id="create-category" label="Category">
              <FilterSelect
                value={values.category}
                onChange={(value) => update("category", value)}
                options={RFQ_CATEGORY_OPTIONS}
                label="Category"
                isIcon={false}
                disabled={busy}
              />
            </Field>
            <div id="create-quantity" className="scroll-mt-36">
              <TextField
                label="Quantity *"
                inputMode="numeric"
                value={values.quantity}
                error={errors.quantity}
                disabled={busy}
                onChange={(event) =>
                  update("quantity", event.target.value.replace(/[^\d]/g, ""))
                }
              />
            </div>
            <Field id="create-unit" label="Unit">
              <FilterSelect
                value={values.unit}
                onChange={(value) => update("unit", value)}
                options={RFQ_UNIT_OPTIONS}
                label="Unit"
                isIcon={false}
                disabled={busy}
              />
            </Field>
            <Field
              id="create-specifications"
              error={errors.specifications}
              className="sm:col-span-2"
            >
              <TextAreaField
                label="Specifications"
                rows={4}
                maxLength={CREATE_RFQ_LIMITS.maxSpecifications}
                showCount
                value={values.specifications}
                disabled={busy}
                onChange={(event) =>
                  update("specifications", event.target.value)
                }
              />
            </Field>
          </div>
        </section>

        <section
          style={{ animationDelay: "60ms" }}
          className="animate-fade-up rounded-2xl border border-border bg-surface p-5"
        >
          <h2 className="font-semibold text-foreground">Commercial details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="create-currency" label="Quote currency">
              <CurrencyFilterSelect<CurrencyCode>
                value={values.currency}
                onChange={(value) => update("currency", value)}
                options={CURRENCY_OPTIONS}
                label="Quote currency"
                disabled={busy}
              />
            </Field>
            <div id="create-buyer" className="scroll-mt-36">
              <TextField
                label="Buyer name *"
                maxLength={CREATE_RFQ_LIMITS.maxBuyer}
                value={values.buyer}
                error={errors.buyer}
                disabled={busy}
                onChange={(event) => update("buyer", event.target.value)}
              />
            </div>
            <Field id="create-quoteBy" error={errors.quoteBy}>
              <DatePicker
                label="Quotation deadline * (6:00 PM IST)"
                value={values.quoteBy}
                minDate={getTodayIsoDate()}
                onChange={(value) => update("quoteBy", value)}
              />
            </Field>
            <Field id="create-requiredBy" error={errors.requiredBy}>
              <DatePicker
                label="Required by"
                value={values.requiredBy}
                minDate={values.quoteBy || getTodayIsoDate()}
                onChange={(value) => update("requiredBy", value)}
              />
            </Field>
            <div
              id="create-deliveryDestination"
              className="scroll-mt-36 sm:col-span-2"
            >
              <TextField
                label="Delivery destination *"
                placeholder="e.g. ARB Plant 1, Pune"
                maxLength={CREATE_RFQ_LIMITS.maxDestination}
                value={values.deliveryDestination}
                error={errors.deliveryDestination}
                disabled={busy}
                onChange={(event) =>
                  update("deliveryDestination", event.target.value)
                }
              />
            </div>
          </div>
        </section>

        <section
          style={{ animationDelay: "120ms" }}
          className="animate-fade-up rounded-2xl border border-border bg-surface p-5"
        >
          <h2 className="font-semibold text-foreground">Buyer documents</h2>
          <AttachmentUploader
            className="mt-4"
            label="Attach drawings or specifications"
            value={values.attachments}
            onChange={(files) => update("attachments", files)}
            upload={rfqService.uploadAttachment}
            rules={RFQ_ATTACHMENT_RULES}
            disabled={busy}
            onBusyChange={handleBusyChange}
          />
        </section>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => navigate(APP_ROUTES.rfqs, { viewTransition: true })}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" loading={busy} disabled={uploading}>
            <PlusIcon className="size-4" />
            {uploading ? "Uploading…" : "Create RFQ"}
          </Button>
        </div>
      </form>

      <LeaveConfirmDialog
        open={guard.blocked}
        onStay={guard.stay}
        onLeave={guard.leave}
        title="Discard this RFQ?"
        description="The details you entered will be lost."
        note="Nothing has been created yet."
      />
    </div>
  );
};

export default CreateRfq;
