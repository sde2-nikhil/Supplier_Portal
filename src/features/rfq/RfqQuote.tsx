import AttachmentUploader from "@/components/common/AttachmentUploader";
import DeadlineChip from "@/components/common/DeadlineChip";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import {
  AlertIcon,
  DocumentIcon,
  LockIcon,
  SendIcon,
} from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { APP_ROUTES } from "@/constants/routes";
import QuoteTotals from "@/features/rfq/components/QuoteTotals";
import RfqPageHeader from "@/features/rfq/components/RfqPageHeader";
import RfqDetailsSkeleton from "@/features/rfq/components/skeleton/RfqDetailsSkeleton";
import {
  DELIVERY_TERM_OPTIONS,
  PAYMENT_TERM_OPTIONS,
  QUOTE_LIMITS,
  RFQ_ATTACHMENT_RULES,
  TAX_RATE_OPTIONS,
} from "@/features/rfq/constants";
import {
  rfqService,
  RfqServiceError,
  type SubmitMode,
} from "@/features/rfq/rfq.service";
import type {
  FieldErrors,
  RfqItem,
  RfqQuoteValues,
} from "@/features/rfq/types";
import { useRfqDetails } from "@/features/rfq/useRfqDetails";
import {
  calculateQuoteTotals,
  getDefaultQuote,
  getLatestRevision,
  getLeadTimeWarning,
  getRfqDeadline,
  getRfqPermissions,
  isSameQuote,
  validateQuote,
} from "@/features/rfq/utils";
import { useNow } from "@/hooks/useNow";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { cn } from "@/utils/cn";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatCurrency, formatQuantity } from "@/utils/format.utils";
import { getRfqDetailsPath } from "@/utils/routes";
import {
  useCallback,
  useState,
  type FC,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { useNavigate, useParams } from "react-router-dom";

const MODE_COPY: Record<
  SubmitMode,
  { title: string; submit: string; confirm: string }
> = {
  initial: {
    title: "Prepare quotation",
    submit: "Review & submit",
    confirm: "Submit quotation",
  },
  revision: {
    title: "Revise quotation",
    submit: "Review revision",
    confirm: "Send revision",
  },
  counter_revision: {
    title: "Revised offer",
    submit: "Review offer",
    confirm: "Send revised offer",
  },
};

const FieldShell: FC<{
  id: string;
  label?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}> = ({ id, label, error, children, className }) => (
  <div id={id} className={cn("min-w-0 scroll-mt-36", className)}>
    {label && (
      <p className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </p>
    )}
    {children}
    {error && <p className="mt-1 text-xs text-danger">{error}</p>}
  </div>
);

const Section: FC<{
  title: string;
  description?: string;
  children: ReactNode;
  delay: number;
}> = ({ title, description, children, delay }) => (
  <section
    style={{ animationDelay: `${delay * 60}ms` }}
    className="animate-fade-up rounded-2xl border border-border bg-surface p-5"
  >
    <h2 className="font-semibold text-foreground">{title}</h2>
    {description && (
      <p className="mt-0.5 text-sm text-secondary-text">{description}</p>
    )}
    <div className="mt-4">{children}</div>
  </section>
);

const QuoteForm: FC<{ rfq: RfqItem }> = ({ rfq }) => {
  const navigate = useNavigate();
  const now = useNow(15_000, getRfqDeadline(rfq));
  const permissions = getRfqPermissions(rfq, now);
  const latest = getLatestRevision(rfq);

  const mode: SubmitMode | null = permissions.canQuote
    ? "initial"
    : permissions.canRespondToCounter
      ? "counter_revision"
      : permissions.canRevise
        ? "revision"
        : null;

  const [initial] = useState(() => getDefaultQuote(rfq));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<RfqQuoteValues>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState<"draft" | "submit" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const dirty = !isSameQuote(values, initial);
  const guard = useUnsavedChangesGuard(dirty && busy === null);
  const locked = mode === null;
  const disabled = locked || busy !== null;
  const totals = calculateQuoteTotals(values, rfq.quantity);
  const leadWarning = getLeadTimeWarning(values, rfq);
  const symbol = getCurrencySymbol(rfq.currency);
  const handleBusyChange = useCallback(
    (value: boolean) => setUploading(value),
    [],
  );

  const update = <K extends keyof RfqQuoteValues>(
    key: K,
    value: RfqQuoteValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      current[key] ? { ...current, [key]: undefined } : current,
    );
    setFormError("");
  };

  const focusFirstError = (fieldErrors: FieldErrors<RfqQuoteValues>) => {
    const key = Object.keys(fieldErrors).find(
      (name) => fieldErrors[name as keyof RfqQuoteValues],
    );
    if (!key) return;
    const container = document.getElementById(`quote-${key}`);
    container?.scrollIntoView({ behavior: "smooth", block: "center" });
    container
      ?.querySelector<HTMLElement>("input, textarea, button")
      ?.focus({ preventScroll: true });
  };

  const fail = (caught: unknown, fallback: string) => {
    setFormError(caught instanceof Error ? caught.message : fallback);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const leaveTo = (saved: RfqItem, notice: string) => {
    guard.allowNavigation();
    navigate(getRfqDetailsPath(saved.id), {
      replace: true,
      viewTransition: true,
      state: { notice },
    });
  };

  const handleSaveDraft = async () => {
    if (busy || mode !== "initial") return;
    const fieldErrors = validateQuote(values, rfq, { draft: true });
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean))
      return focusFirstError(fieldErrors);

    setBusy("draft");
    try {
      leaveTo(
        await rfqService.saveQuoteDraft(rfq.id, values, rfq.status),
        "Draft saved. It isn't visible to the buyer yet.",
      );
    } catch (caught) {
      fail(caught, "The draft couldn't be saved. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const handleReview = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !mode) return;

    if (uploading) {
      setFormError("Wait for attachments to finish uploading.");
      return;
    }

    const fieldErrors = validateQuote(values, rfq);
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean))
      return focusFirstError(fieldErrors);

    if (!totals) {
      setFormError(
        "The quotation total couldn't be calculated. Check the amounts.",
      );
      return;
    }

    if (mode !== "initial" && latest && isSameQuote(values, latest.quote)) {
      setFormError(
        `Nothing changed compared with revision ${latest.revision}. Update at least one value.`,
      );
      return;
    }

    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    if (busy || !mode) return;
    setBusy("submit");
    try {
      const saved = await rfqService.submitQuote(rfq.id, values, {
        mode,
        expected: rfq.status,
        reason:
          mode === "counter_revision"
            ? "Revised offer after counter-offer"
            : mode === "revision"
              ? "Supplier revision"
              : undefined,
      });
      setConfirmOpen(false);
      leaveTo(
        saved,
        mode === "initial"
          ? "Quotation submitted. The buyer has been notified."
          : `Revision ${saved.revisions.length} sent to the buyer.`,
      );
    } catch (caught) {
      setConfirmOpen(false);
      fail(caught, "The quotation couldn't be submitted. Please try again.");
      if (caught instanceof RfqServiceError && caught.code === "stale") {
        setFormError(
          `${caught.message} Your entries are still here — copy them before reloading.`,
        );
      }
    } finally {
      setBusy(null);
    }
  };

  const copy = mode ? MODE_COPY[mode] : MODE_COPY.initial;
  const minValidity =
    rfq.quoteBy > getTodayIsoDate() ? rfq.quoteBy : getTodayIsoDate();

  return (
    <div className={cn("rfq-page mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>{`${copy.title} · ${rfq.id} · Supplier Portal`}</title>

      <RfqPageHeader
        rfq={rfq}
        permissions={permissions}
        now={now}
        eyebrow={copy.title}
        backTo={getRfqDetailsPath(rfq.id)}
        backLabel="Back to RFQ"
      />

      {locked && (
        <Alert className="animate-fade-up">
          <span className="inline-flex items-start gap-1.5">
            <LockIcon className="mt-0.5 size-4 shrink-0" />
            {permissions.lockedReason ??
              "This quotation can't be edited in the RFQ's current state."}
          </span>{" "}
          <ButtonLink
            to={getRfqDetailsPath(rfq.id)}
            variant="ghost"
            className="ml-1 h-auto px-1 underline"
          >
            View RFQ
          </ButtonLink>
        </Alert>
      )}

      {formError && <Alert className="animate-fade-up">{formError}</Alert>}

      {mode === "counter_revision" && rfq.counterOffer && (
        <div className="animate-fade-up rounded-xl border border-primary bg-hover p-4 text-sm">
          Buyer target:{" "}
          <strong>
            {formatCurrency(rfq.counterOffer.targetUnitRate, rfq.currency)}
          </strong>{" "}
          per {rfq.unit}. Send your best revised price and terms.
        </div>
      )}

      <form
        onSubmit={handleReview}
        noValidate
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="min-w-0 space-y-6">
          <Section
            title="Pricing"
            description={`${formatQuantity(rfq.quantity, rfq.unit)} · prices in ${rfq.currency}`}
            delay={0}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div id="quote-unitRate" className="scroll-mt-36">
                <TextField
                  label={`Unit rate (${rfq.currency}) *`}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  value={values.unitRate}
                  disabled={disabled}
                  error={errors.unitRate}
                  startAdornment={
                    <span className="text-sm font-semibold text-secondary-text">
                      {symbol}
                    </span>
                  }
                  endAdornment={
                    <span className="text-xs text-secondary-text">
                      / {rfq.unit}
                    </span>
                  }
                  onChange={(event) => update("unitRate", event.target.value)}
                />
              </div>
              <div id="quote-freight" className="scroll-mt-36">
                <TextField
                  label="Freight & packing"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  hint="Leave blank if included in the unit rate."
                  value={values.freight}
                  disabled={disabled}
                  error={errors.freight}
                  startAdornment={
                    <span className="text-sm font-semibold text-secondary-text">
                      {symbol}
                    </span>
                  }
                  onChange={(event) => update("freight", event.target.value)}
                />
              </div>
              <FieldShell
                id="quote-taxRate"
                label="Tax rate"
                error={errors.taxRate}
              >
                <FilterSelect
                  value={values.taxRate}
                  onChange={(value) => update("taxRate", value)}
                  options={TAX_RATE_OPTIONS}
                  label="Tax rate"
                  isIcon={false}
                  disabled={disabled}
                />
              </FieldShell>
            </div>
          </Section>

          <Section title="Delivery & commercial terms" delay={1}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div id="quote-leadTimeDays" className="scroll-mt-36">
                <TextField
                  label="Lead time *"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 10"
                  value={values.leadTimeDays}
                  disabled={disabled}
                  error={errors.leadTimeDays}
                  endAdornment={
                    <span className="text-xs text-secondary-text">days</span>
                  }
                  onChange={(event) =>
                    update(
                      "leadTimeDays",
                      event.target.value.replace(/[^\d]/g, ""),
                    )
                  }
                />
              </div>
              <FieldShell id="quote-validUntil" error={errors.validUntil}>
                <DatePicker
                  label="Quotation valid until *"
                  value={values.validUntil}
                  minDate={minValidity}
                  onChange={(value) => update("validUntil", value)}
                />
              </FieldShell>
              <FieldShell
                id="quote-paymentTerms"
                label="Payment terms"
                error={errors.paymentTerms}
              >
                <FilterSelect
                  value={values.paymentTerms}
                  onChange={(value) => update("paymentTerms", value)}
                  options={PAYMENT_TERM_OPTIONS}
                  label="Payment terms"
                  isIcon={false}
                  disabled={disabled}
                />
              </FieldShell>
              <FieldShell
                id="quote-deliveryTerms"
                label="Delivery terms"
                error={errors.deliveryTerms}
              >
                <FilterSelect
                  value={values.deliveryTerms}
                  onChange={(value) => update("deliveryTerms", value)}
                  options={DELIVERY_TERM_OPTIONS}
                  label="Delivery terms"
                  isIcon={false}
                  disabled={disabled}
                />
              </FieldShell>
            </div>

            {leadWarning && (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning-surface px-3 py-2 text-sm text-warning-muted">
                <AlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {leadWarning}
              </p>
            )}
          </Section>

          <Section
            title="Supporting documents"
            description="Datasheets, test reports, certificates or drawings."
            delay={2}
          >
            <AttachmentUploader
              label="Upload documents"
              value={values.attachments}
              onChange={(files) => update("attachments", files)}
              upload={rfqService.uploadAttachment}
              rules={RFQ_ATTACHMENT_RULES}
              disabled={disabled}
              onBusyChange={handleBusyChange}
            />
          </Section>

          <Section title="Notes & deviations" delay={3}>
            <div id="quote-notes" className="scroll-mt-36">
              <TextAreaField
                label="Commercial notes"
                value={values.notes}
                maxLength={QUOTE_LIMITS.maxNotes}
                showCount
                rows={4}
                disabled={disabled}
                placeholder="Deviations from the specification, warranty, MOQ, packaging…"
                onChange={(event) => update("notes", event.target.value)}
              />
              {errors.notes && (
                <p className="mt-1 text-xs text-danger">{errors.notes}</p>
              )}
            </div>
          </Section>
        </div>

        <aside className="animate-fade-up space-y-4 rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-32">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-foreground">Summary</h2>
            <DeadlineChip deadline={permissions.deadline} now={now} />
          </div>

          <QuoteTotals
            totals={totals}
            currency={rfq.currency}
            taxRate={values.taxRate}
          />

          {latest && mode !== "initial" && (
            <p className="text-xs text-secondary-text">
              Current revision {latest.revision}:{" "}
              {formatCurrency(latest.totals.total, rfq.currency)}
              {totals && totals.total !== latest.totals.total && (
                <span
                  className={
                    totals.total < latest.totals.total
                      ? " text-success-foreground"
                      : " text-danger"
                  }
                >
                  {" "}
                  ({totals.total < latest.totals.total ? "−" : "+"}
                  {formatCurrency(
                    Math.abs(totals.total - latest.totals.total),
                    rfq.currency,
                  )}
                  )
                </span>
              )}
            </p>
          )}

          <div className="space-y-2 border-t border-border pt-4">
            <Button
              type="submit"
              fullWidth
              disabled={disabled || uploading}
              loading={busy === "submit"}
            >
              <SendIcon className="size-4" />
              {uploading ? "Uploading…" : copy.submit}
            </Button>
            {mode === "initial" && (
              <Button
                variant="secondary"
                fullWidth
                onClick={handleSaveDraft}
                disabled={disabled || uploading}
                loading={busy === "draft"}
              >
                Save draft
              </Button>
            )}
            <p className="pt-1 text-center text-xs text-secondary-text">
              {dirty ? "Unsaved changes" : "No changes yet"} · taxes shown for
              reference
            </p>
          </div>
        </aside>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title={`${copy.confirm}?`}
        description={`The buyer will see a total of ${formatCurrency(totals?.total, rfq.currency)} for ${formatQuantity(rfq.quantity, rfq.unit)}.`}
        confirmLabel={copy.confirm}
        loading={busy === "submit"}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleSubmit}
      >
        <ul className="space-y-1 text-sm text-secondary-text">
          <li>Lead time: {values.leadTimeDays} days</li>
          <li>Valid until: {values.validUntil}</li>
          <li>Attachments: {values.attachments.length || "none"}</li>
          {permissions.deadline && (
            <li>You can revise or withdraw until the deadline closes.</li>
          )}
        </ul>
      </ConfirmDialog>

      <LeaveConfirmDialog
        open={guard.blocked}
        onStay={guard.stay}
        onLeave={guard.leave}
        title="Leave without saving?"
        description="Your quotation changes haven't been saved."
        note={
          mode === "initial"
            ? "Use “Save draft” to keep your progress."
            : "Your last submitted revision stays unchanged."
        }
      />
    </div>
  );
};

const RfqQuote: FC = () => {
  const { rfqId } = useParams();
  const { state, retry } = useRfqDetails(rfqId);

  if (
    state.status === "loading" ||
    (state.status === "success" && state.refreshing)
  ) {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <RfqDetailsSkeleton />
      </div>
    );
  }

  if (state.status === "not_found") {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <EmptyState
          icon={DocumentIcon}
          title="RFQ not found"
          description="This RFQ doesn't exist or is no longer shared with you."
          action={{ label: "Back to RFQs", to: APP_ROUTES.rfqs }}
        />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className={cn("rfq-page mx-auto", PAGE_MAX_WIDTH)}>
        <ErrorState message={state.message} onRetry={retry} />
      </div>
    );
  }

  return (
    <QuoteForm
      key={`${state.rfq.id}-${state.rfq.status}-${state.rfq.revisions.length}`}
      rfq={state.rfq}
    />
  );
};

export default RfqQuote;
