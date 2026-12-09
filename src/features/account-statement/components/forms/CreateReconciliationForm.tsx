import { CheckCircleIcon, ReceiptIcon, SendIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import TextLink from "@/components/ui/TextLink";
import { accountStatementService } from "@/features/account-statement/accountStatement.service";
import ReconItemsEditor from "@/features/account-statement/components/forms/ReconItemsEditor";
import { RECON_LIMITS } from "@/features/account-statement/constants";
import type {
  AccountStatementData,
  CreateReconValues,
  Reconciliation,
} from "@/features/account-statement/types";
import {
  buildStatement,
  downloadReconDocument,
  findOverlappingOpenRecon,
  formatSigned,
  isValidIsoDate,
  isZero,
  parseSignedMoney,
  signedItemAmount,
  validateCreateRecon,
  validateReconItems,
} from "@/features/account-statement/utils";
import { PO_DOCUMENT_RULES } from "@/features/purchase-order/constants";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { round2 } from "@/features/purchase-order/utils";
import { cn } from "@/utils/cn";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatCurrency } from "@/utils/format.utils";
import { getReconciliationDetailsPath } from "@/utils/routes";
import { useMemo, useState, type FC } from "react";

interface CreateReconciliationFormProps {
  data: AccountStatementData;
  initial: CreateReconValues;
  onCompanyChange: (companyId: string) => void;
  onCreated: (record: Reconciliation) => void;
  onCancel: () => void;
  onReload: () => void;
}

const cleanSigned = (value: string) => value.replace(/[^\d.,\-−]/g, "");

const CreateReconciliationForm: FC<CreateReconciliationFormProps> = ({
  data,
  initial,
  onCompanyChange,
  onCreated,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<CreateReconValues>(initial, "create-recon");
  const { values, errors, update } = form;
  const [showItemErrors, setShowItemErrors] = useState(false);
  const today = getTodayIsoDate();
  const currency = data.defaultCurrency;
  const money = (value: number) => formatCurrency(value, currency);
  const difference = values.kind === "difference";

  const periodValid =
    isValidIsoDate(values.periodFrom) &&
    isValidIsoDate(values.periodTo) &&
    values.periodFrom <= values.periodTo;

  const arbBalance = useMemo(
    () =>
      periodValid
        ? buildStatement(
            data,
            values.companyId,
            values.periodFrom,
            values.periodTo,
          ).closingBalance
        : null,
    [data, periodValid, values.companyId, values.periodFrom, values.periodTo],
  );
  const supplierBalance = parseSignedMoney(values.supplierBalance);
  const gap =
    arbBalance !== null && supplierBalance !== null
      ? round2(supplierBalance - arbBalance)
      : null;
  const explained = round2(
    values.items.reduce((sum, item) => sum + (signedItemAmount(item) ?? 0), 0),
  );
  const unexplained = gap === null ? null : round2(gap - explained);

  const companyTransactions = useMemo(
    () =>
      data.transactions
        .filter(
          (entry) =>
            entry.companyId === values.companyId &&
            isValidIsoDate(entry.date) &&
            (!periodValid ||
              ((entry.date ?? "") >= values.periodFrom &&
                (entry.date ?? "") <= values.periodTo) ||
              values.items.some((item) => item.transactionId === entry.id)),
        )
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    [
      data.transactions,
      periodValid,
      values.companyId,
      values.periodFrom,
      values.periodTo,
      values.items,
    ],
  );

  const overlapping =
    periodValid && difference
      ? findOverlappingOpenRecon(
          data,
          values.companyId,
          values.periodFrom,
          values.periodTo,
        )
      : undefined;

  const itemErrors = showItemErrors
    ? validateReconItems(values.items, data)
    : {};

  const companyOptions = data.companies.map((company) => ({
    value: company.id,
    label: company.name,
  }));

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={difference ? "Send to ARB finance" : "Confirm balance"}
      submitIcon={
        difference ? (
          <SendIcon className="size-4" />
        ) : (
          <CheckCircleIcon className="size-4" />
        )
      }
      footerNote={
        gap === null
          ? "Enter your closing balance to compare"
          : isZero(gap)
            ? "Balances match"
            : `Difference ${formatSigned(gap, currency)}`
      }
      leaveTitle="Discard this reconciliation?"
      onSubmit={(allowNavigation) => {
        setShowItemErrors(true);
        form.submit(
          (current) => validateCreateRecon(current, { data, today }),
          async (current) => {
            const created =
              await accountStatementService.createReconciliation(current);
            allowNavigation();
            onCreated(created);
          },
          () => undefined,
        );
      }}
    >
      <RecordSectionCard
        title="What do you want to do?"
        description="Most months your books agree — confirm in one step. If they don't, tell ARB exactly why."
      >
        <RecordChoiceCards
          label="Reconciliation type"
          hideLabel
          value={values.kind}
          disabled={form.busy}
          onChange={(kind) => update("kind", kind)}
          options={[
            {
              value: "confirmation",
              label: "Confirm balance",
              description: "Your closing balance matches ARB's.",
              icon: CheckCircleIcon,
            },
            {
              value: "difference",
              label: "Report a difference",
              description: "List what's missing or wrong, with evidence.",
              icon: ReceiptIcon,
            },
          ]}
        />
      </RecordSectionCard>

      <RecordSectionCard title="Account & period" delay={1}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField
            id="create-recon-companyId"
            label="ARB company *"
            error={errors.companyId}
            className="sm:col-span-2"
          >
            <FilterSelect
              label="ARB company"
              value={values.companyId}
              onChange={(companyId) => {
                update("companyId", companyId);
                update(
                  "items",
                  values.items.map((item) =>
                    item.transactionId
                      ? { ...item, transactionId: "", reference: "" }
                      : item,
                  ),
                );
                onCompanyChange(companyId);
              }}
              options={companyOptions}
              isIcon={false}
              disabled={form.busy || companyOptions.length < 2}
            />
          </RecordField>
          <RecordField id="create-recon-periodFrom" error={errors.periodFrom}>
            <DatePicker
              label="From *"
              value={values.periodFrom}
              maxDate={values.periodTo || today}
              onChange={(value) => update("periodFrom", value)}
            />
          </RecordField>
          <RecordField id="create-recon-periodTo" error={errors.periodTo}>
            <DatePicker
              label="To *"
              value={values.periodTo}
              minDate={values.periodFrom || undefined}
              maxDate={today}
              onChange={(value) => update("periodTo", value)}
            />
          </RecordField>
        </div>

        {overlapping && (
          <RecordCallout
            tone="info"
            title={`${overlapping.id} is already open for an overlapping period`}
            className="mt-4"
          >
            You can still report a new difference, but if it's about the same
            entries, add it to{" "}
            <TextLink
              to={getReconciliationDetailsPath(overlapping.id)}
              viewTransition
            >
              {overlapping.id}
            </TextLink>{" "}
            instead.
          </RecordCallout>
        )}
      </RecordSectionCard>

      <RecordSectionCard
        title="Closing balance"
        description="What ARB owes you at the end of the period. Use a minus sign if you owe ARB."
        delay={2}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-hover p-4">
            <p className="text-xs text-secondary-text">Per ARB's ledger</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {arbBalance === null ? "—" : money(arbBalance)}
            </p>
          </div>

          <RecordField
            id="create-recon-supplierBalance"
            error={errors.supplierBalance}
          >
            <TextField
              label="Per your books *"
              inputMode="decimal"
              value={values.supplierBalance}
              disabled={form.busy}
              placeholder="0.00"
              onChange={(event) =>
                update("supplierBalance", cleanSigned(event.target.value))
              }
            />
          </RecordField>

          <div
            aria-live="polite"
            className={cn(
              "rounded-xl border p-4 transition-colors duration-300",
              gap === null
                ? "border-border bg-surface"
                : isZero(gap)
                  ? "border-success-border bg-success-surface/60"
                  : "border-danger-border bg-danger-surface/40",
            )}
          >
            <p className="text-xs text-secondary-text">Difference</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {gap === null ? "—" : formatSigned(gap, currency)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {!difference && arbBalance !== null && (
            <Button
              variant="secondary"
              className="h-9 px-3 text-xs"
              disabled={form.busy}
              onClick={() => update("supplierBalance", arbBalance.toFixed(2))}
            >
              My books show the same — use {money(arbBalance)}
            </Button>
          )}
          {difference && arbBalance !== null && values.items.length > 0 && (
            <Button
              variant="secondary"
              className="h-9 px-3 text-xs"
              disabled={form.busy}
              onClick={() =>
                update(
                  "supplierBalance",
                  round2(arbBalance + explained).toFixed(2),
                )
              }
            >
              Calculate from my lines ({money(round2(arbBalance + explained))})
            </Button>
          )}
        </div>

        {!difference && gap !== null && !isZero(gap) && (
          <RecordCallout
            tone="warning"
            title="The balances don't match"
            className="mt-4"
          >
            Your books differ by {formatSigned(gap, currency)}.{" "}
            <button
              type="button"
              className="font-medium underline"
              onClick={() => update("kind", "difference")}
            >
              Report a difference instead
            </button>
          </RecordCallout>
        )}
      </RecordSectionCard>

      <AnimatedHeight open={difference}>
        {difference && (
          <div className="space-y-6">
            <RecordSectionCard
              title="What explains the difference?"
              description="One line per invoice, payment or deduction that doesn't match."
              delay={3}
            >
              <RecordField id="create-recon-items" error={errors.items}>
                <ReconItemsEditor
                  items={values.items}
                  onChange={(items) => update("items", items)}
                  transactions={companyTransactions}
                  currency={currency}
                  errors={itemErrors}
                  disabled={form.busy}
                />
              </RecordField>

              {unexplained !== null && values.items.length > 0 && (
                <div
                  className={cn(
                    "mt-4 flex flex-wrap justify-between gap-2 rounded-xl px-4 py-3 text-sm",
                    isZero(unexplained)
                      ? "bg-success-surface/60"
                      : "bg-caution-surface/60",
                  )}
                >
                  <span className="text-secondary-text">
                    Lines{" "}
                    <strong className="tabular-nums text-foreground">
                      {formatSigned(explained, currency)}
                    </strong>
                  </span>
                  <span className="text-secondary-text">
                    {isZero(unexplained) ? (
                      <strong className="text-foreground">
                        Fully explained
                      </strong>
                    ) : (
                      <>
                        Unexplained{" "}
                        <strong className="tabular-nums text-foreground">
                          {formatSigned(unexplained, currency)}
                        </strong>
                      </>
                    )}
                  </span>
                </div>
              )}
            </RecordSectionCard>

            <RecordSectionCard title="Summary & evidence" delay={4}>
              <div className="space-y-5">
                <RecordField id="create-recon-note" error={errors.note}>
                  <TextAreaField
                    label="Summary for ARB finance *"
                    rows={4}
                    maxLength={RECON_LIMITS.maxDetail}
                    showCount
                    value={values.note}
                    disabled={form.busy}
                    placeholder="e.g. Our ledger shows VE/26-27/097 delivered on GRN-2026-3318 but it's missing from ARB's statement."
                    onChange={(event) => update("note", event.target.value)}
                  />
                </RecordField>
                <RecordField
                  id="create-recon-documents"
                  error={errors.documents}
                >
                  <AttachmentUploader
                    label="Your ledger extract & evidence *"
                    value={values.documents}
                    onChange={(files) => update("documents", files)}
                    upload={accountStatementService.uploadDocument}
                    rules={PO_DOCUMENT_RULES}
                    disabled={form.busy}
                    onBusyChange={form.onBusyChange}
                    onDownload={(file) =>
                      downloadReconDocument({ id: "new" }, file)
                    }
                  />
                </RecordField>
              </div>
            </RecordSectionCard>
          </div>
        )}
      </AnimatedHeight>

      {!difference && (
        <RecordSectionCard title="Note (optional)" delay={3}>
          <RecordField id="create-recon-note" error={errors.note}>
            <TextAreaField
              label="Anything ARB should know"
              rows={3}
              maxLength={RECON_LIMITS.maxDetail}
              showCount
              value={values.note}
              disabled={form.busy}
              onChange={(event) => update("note", event.target.value)}
            />
          </RecordField>
        </RecordSectionCard>
      )}
    </RecordFormShell>
  );
};

export default CreateReconciliationForm;
