import PageNotice from "@/components/common/PageNotice";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import ModalProductSummary from "@/components/modal/ModalProductSummary";
import ModalRecordHeader from "@/components/modal/ModalRecordHeader";
import {
  paymentOptions,
  statusContent,
} from "@/components/modal/rfqModal/constants";
import type {
  BusyAction,
  RfqQuotationModalProps,
} from "@/components/modal/rfqModal/types";
import { getInitialQuote } from "@/components/modal/rfqModal/utils";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import { CheckCircleIcon, CubeIcon, SendIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { rfqService } from "@/features/rfq/rfq.service";
import type { RfqQuoteValues } from "@/features/rfq/types";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { useId, useState, type FC, type SyntheticEvent } from "react";

const RfqQuotationModal: FC<RfqQuotationModalProps> = ({
  rfq,
  onClose,
  onUpdated,
}) => {
  const formId = useId();
  const [quote, setQuote] = useState(() => getInitialQuote(rfq));
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [error, setError] = useState("");

  const isSubmitted = rfq.status === "submitted";
  const busy = busyAction !== null;
  const status = statusContent[rfq.status];
  const unitRate = Number(quote.unitRate);
  const subtotal =
    Number.isFinite(unitRate) && Number.isFinite(rfq.quantity)
      ? unitRate * rfq.quantity
      : Number.NaN;

  const updateQuote = <K extends keyof RfqQuoteValues>(
    key: K,
    value: RfqQuoteValues[K],
  ) => {
    setQuote((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const handleSaveDraft = async () => {
    if (busy) return;

    setError("");

    if (quote.notes.length > 2000) {
      setError("Commercial notes must be 2,000 characters or fewer.");
      return;
    }

    setBusyAction("draft");

    try {
      await rfqService.saveQuoteDraft(rfq.id, quote);
      onUpdated();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The quotation draft could not be saved. Please try again.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (busy) return;

    setError("");

    const cleanRate = quote.unitRate.trim();
    const cleanLeadTime = quote.leadTimeDays.trim();
    const rate = Number(cleanRate);
    const leadTime = Number(cleanLeadTime);

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(cleanRate) ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      setError("Enter a valid unit rate greater than zero.");
      return;
    }

    if (
      !/^\d+$/.test(cleanLeadTime) ||
      !Number.isSafeInteger(leadTime) ||
      leadTime < 1
    ) {
      setError("Enter a valid lead time of at least one day.");
      return;
    }

    if (!isValidIsoDate(quote.validUntil)) {
      setError("Select a valid quotation expiry date.");
      return;
    }

    if (quote.validUntil < getTodayIsoDate()) {
      setError("The quotation expiry date cannot be in the past.");
      return;
    }

    if (!paymentOptions.some((option) => option.value === quote.paymentTerms)) {
      setError("Select valid payment terms.");
      return;
    }

    if (quote.notes.length > 2000) {
      setError("Commercial notes must be 2,000 characters or fewer.");
      return;
    }

    if (
      !Number.isFinite(rfq.quantity) ||
      rfq.quantity <= 0 ||
      !Number.isFinite(rate * rfq.quantity)
    ) {
      setError("This RFQ has an invalid quantity or quotation total.");
      return;
    }

    setError("");
    setBusyAction("submit");

    try {
      await rfqService.submitQuote(rfq.id, {
        ...quote,
        unitRate: cleanRate,
        leadTimeDays: cleanLeadTime,
      });
      onUpdated();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The quotation could not be submitted. Please try again.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const closeIfIdle = () => {
    if (!busy) onClose();
  };

  return (
    <Modal
      open
      onClose={closeIfIdle}
      ariaLabel={isSubmitted ? "Quotation detail" : "Prepare quotation"}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title={isSubmitted ? "Quotation detail" : "Prepare quotation"}
        eyebrow="Supplier workspace"
        size="lg"
        onClose={closeIfIdle}
        footer={
          <ModalFooterActions
            alignment="right"
            actions={[
              {
                id: "save-draft",
                type: "button",
                variant: "secondary",
                label: "Save draft",
                disabled: busy,
                loading: busyAction === "draft",
                onClick: handleSaveDraft,
              },
              {
                id: "submit-quotation",
                type: "submit",
                form: formId,
                label: isSubmitted ? "Submit revision" : "Submit quotation",
                icon: <SendIcon className="size-4" />,
                disabled: busy,
                loading: busyAction === "submit",
              },
            ]}
          />
        }
      >
        <ModalFormShell
          id={formId}
          onSubmit={handleSubmit}
          error={error}
          busy={busy}
          noValidate
        >
          <ModalRecordHeader
            title={rfq.id}
            subtitle={rfq.requirement}
            statusLabel={status.label}
            statusTone={status.tone}
          />

          <dl className="grid grid-cols-2 gap-4">
            <div className="min-w-0">
              <dt className="text-sm text-secondary-text">Quote deadline</dt>
              <dd className="mt-1 wrap-break-word">
                {formatDate(rfq.quoteBy)} · 6:00 PM IST
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-sm text-secondary-text">Buyer</dt>
              <dd className="mt-1 wrap-break-word">
                {rfq.buyer || "Not provided"}
              </dd>
            </div>
          </dl>

          {isSubmitted && (
            <PageNotice icon={CheckCircleIcon}>
              Revision {Math.max(1, rfq.revision ?? 1)} submitted. Submitting
              again creates a new demo revision.
            </PageNotice>
          )}

          <ModalProductSummary
            title={rfq.productName || rfq.requirement}
            icon={<CubeIcon className="size-8 shrink-0" />}
            details={
              <>
                {formatQuantity(rfq.quantity, rfq.unit)} required
                {rfq.deliveryDestination
                  ? ` · Delivery to ${rfq.deliveryDestination}`
                  : ""}
              </>
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Unit rate (INR)"
              type="text"
              inputMode="decimal"
              value={quote.unitRate}
              disabled={busy}
              onChange={(event) => updateQuote("unitRate", event.target.value)}
            />

            <TextField
              label="Lead time in days *"
              type="text"
              inputMode="numeric"
              value={quote.leadTimeDays}
              disabled={busy}
              onChange={(event) =>
                updateQuote("leadTimeDays", event.target.value)
              }
            />

            <DatePicker
              label="Quotation valid until *"
              value={quote.validUntil}
              minDate={getTodayIsoDate()}
              onChange={(value) => updateQuote("validUntil", value)}
            />

            <div>
              <p className="mb-2 block text-sm">Payment terms</p>
              <FilterSelect
                value={quote.paymentTerms}
                onChange={(value) => updateQuote("paymentTerms", value)}
                options={paymentOptions}
                label="Payment terms"
                isIcon={false}
                disabled={busy}
              />
            </div>
          </div>

          <TextAreaField
            label="Commercial notes / deviations"
            value={quote.notes}
            maxLength={2000}
            rows={4}
            disabled={busy}
            placeholder="Add any deviations or additional terms"
            onChange={(event) => updateQuote("notes", event.target.value)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
            <span className="text-sm text-secondary-text">
              Quoted subtotal · taxes and freight excluded
            </span>
            <span className="text-xl font-medium tabular-nums sm:text-2xl">
              {formatCurrency(subtotal, "INR")}
            </span>
          </div>

          <PageNotice icon={CheckCircleIcon}>
            ARB will review your quotation before issuing an order.
          </PageNotice>
        </ModalFormShell>
      </ModalLayout>
    </Modal>
  );
};

export default RfqQuotationModal;
