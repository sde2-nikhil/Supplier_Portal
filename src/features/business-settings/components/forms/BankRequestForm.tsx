import { ShieldIcon } from "@/assets/icons/icons";
import AttachmentUploader from "@/components/common/AttachmentUploader";
import RecordCallout from "@/components/record/RecordCallout";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Checkbox from "@/components/ui/Checkbox";
import SelectField from "@/components/ui/SelectField";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { businessRequestsService } from "@/features/business-settings/businessRequests.service";
import { submitRequestForm } from "@/features/business-settings/components/forms/submitRequestForm";
import {
  BUSINESS_DOCUMENT_RULES,
  BUSINESS_LIMITS,
  CURRENCY_OPTIONS,
} from "@/features/business-settings/requestConstants";
import { validateBankRequest } from "@/features/business-settings/requestUtils";
import type {
  BankAccount,
  BankRequestValues,
  BusinessRequest,
  BusinessRequestFormProps,
} from "@/features/business-settings/types";
import { normalized } from "@/features/business-settings/utils";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { downloadSupportDocument } from "@/features/support/utils";
import { isCurrencyCode } from "@/utils/currency.utils";
import { type FC } from "react";

const ID = "bank-request";

interface BankRequestFormProps extends BusinessRequestFormProps<BankRequestValues> {
  /** All accounts, to stop the same account being added twice. */
  accounts: readonly BankAccount[];
  openRequests: readonly BusinessRequest[];
  /** The account being replaced; null = adding a new account. */
  replacing: BankAccount | null;
  primary: BankAccount | null;
  companyName: string;
  /** Resubmitting a replacement whose account is no longer active. */
  replacedGone?: boolean;
}

const BankRequestForm: FC<BankRequestFormProps> = ({
  initialValues,
  accounts,
  openRequests,
  replacing,
  primary,
  companyName,
  replacedGone = false,
  submitLabel,
  onSubmit,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<BankRequestValues>(initialValues, ID);
  const { values, errors, update } = form;
  const nameMismatch =
    values.beneficiaryName.trim().length > 1 &&
    normalized(values.beneficiaryName) !== normalized(companyName);
  const currencyChanged =
    replacing !== null && values.currency !== replacing.currency;
  const sameCurrency = accounts.find(
    (account) =>
      account.status === "active" &&
      account.id !== replacing?.id &&
      account.currency === values.currency,
  );
  const hasActive = accounts.some((account) => account.status === "active");
  // The first account, or one replacing the primary, is primary anyway.
  const primaryLocked = !hasActive || Boolean(replacing?.isPrimary);
  const keepsPaying = replacing ?? primary;

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      uploading={form.uploading}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={submitLabel}
      submitIcon={<ShieldIcon className="size-4" />}
      footerNote="Verified by ARB finance · up to 5 working days"
      leaveTitle={
        replacing ? "Discard this bank change?" : "Discard this bank account?"
      }
      onSubmit={(allowNavigation) =>
        submitRequestForm(
          form,
          (v) => validateBankRequest(v, accounts, replacing, openRequests),
          onSubmit,
          onDone,
          allowNavigation,
        )
      }
    >
      <RecordCallout
        tone="warning"
        title="Sample details only"
        icon={ShieldIcon}
      >
        This demo isn't connected to real bank verification. Use a reference
        like <span className="font-mono">DEMO-1234</span> — never a real account
        number.
      </RecordCallout>

      {replacedGone && (
        <RecordCallout tone="warning" title="The account it replaced is gone">
          That account is no longer active, so this will be added as a new
          account instead of a replacement.
        </RecordCallout>
      )}

      {keepsPaying && (
        <RecordCallout
          tone="neutral"
          title={`Payments go to ${keepsPaying.bankName} ···· ${keepsPaying.accountLast4} until this is approved`}
        >
          {replacing
            ? "Once approved, this account replaces it and the old one moves to Previous accounts. Payments already scheduled are not moved."
            : "The new account is added next to your current ones. Payments already scheduled are not moved."}
        </RecordCallout>
      )}

      <RecordSectionCard title="Account holder" delay={1}>
        <div className="space-y-4">
          <RecordField
            id={`${ID}-beneficiaryName`}
            error={errors.beneficiaryName}
          >
            <TextField
              label="Beneficiary name *"
              value={values.beneficiaryName}
              maxLength={BUSINESS_LIMITS.maxBeneficiary}
              disabled={form.busy}
              onChange={(event) =>
                update("beneficiaryName", event.target.value)
              }
            />
          </RecordField>
          {nameMismatch && (
            <RecordCallout
              tone="warning"
              title="This doesn't match your legal name"
            >
              ARB pays only accounts held by “{companyName}”. Expect a request
              for a bank letter if the names differ.
            </RecordCallout>
          )}
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Bank details" delay={2}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField
            id={`${ID}-bankName`}
            error={errors.bankName}
            className="sm:col-span-2"
          >
            <TextField
              label="Bank name *"
              value={values.bankName}
              maxLength={BUSINESS_LIMITS.maxBankName}
              disabled={form.busy}
              onChange={(event) => update("bankName", event.target.value)}
            />
          </RecordField>
          <RecordField
            id={`${ID}-accountReference`}
            error={errors.accountReference}
          >
            <TextField
              label="Sample account reference *"
              value={values.accountReference}
              maxLength={9}
              placeholder="DEMO-0000"
              autoComplete="off"
              spellCheck={false}
              disabled={form.busy}
              onChange={(event) =>
                update("accountReference", event.target.value.toUpperCase())
              }
            />
          </RecordField>
          <RecordField
            id={`${ID}-confirmAccountReference`}
            error={errors.confirmAccountReference}
          >
            <TextField
              label="Re-enter account reference *"
              value={values.confirmAccountReference}
              maxLength={9}
              autoComplete="off"
              spellCheck={false}
              disabled={form.busy}
              onPaste={(event) => event.preventDefault()}
              onChange={(event) =>
                update(
                  "confirmAccountReference",
                  event.target.value.toUpperCase(),
                )
              }
            />
          </RecordField>
          <RecordField
            id={`${ID}-routingReference`}
            error={errors.routingReference}
          >
            <TextField
              label="IFSC / routing reference *"
              value={values.routingReference}
              maxLength={BUSINESS_LIMITS.maxRouting}
              autoComplete="off"
              spellCheck={false}
              disabled={form.busy}
              onChange={(event) =>
                update("routingReference", event.target.value.toUpperCase())
              }
            />
          </RecordField>
          <RecordField
            id={`${ID}-currency`}
            error={errors.currency}
            hint={
              currencyChanged
                ? `The account you're replacing is in ${replacing?.currency}. Invoices will be paid in the new currency.`
                : sameCurrency
                  ? `You already have a ${values.currency} account (${sameCurrency.bankName} ···· ${sameCurrency.accountLast4}). ARB pays the primary one unless an invoice says otherwise.`
                  : undefined
            }
          >
            <SelectField
              label="Account currency"
              value={values.currency}
              options={CURRENCY_OPTIONS}
              disabled={form.busy}
              onChange={(value) => {
                if (isCurrencyCode(value)) update("currency", value);
              }}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard
        title="Default account"
        description="ARB pays invoices into your primary account unless an invoice names another one."
        delay={3}
      >
        {primaryLocked ? (
          <p className="text-sm text-secondary-text">
            {hasActive
              ? "This replaces your primary account, so it becomes the new primary account."
              : "This is your first payment account, so it becomes your primary account."}
          </p>
        ) : (
          <RecordField id={`${ID}-makePrimary`}>
            <Checkbox
              label={`Make this my primary account${primary ? ` (instead of ${primary.bankName} ···· ${primary.accountLast4})` : ""}`}
              checked={values.makePrimary}
              disabled={form.busy}
              onChange={(event) => update("makePrimary", event.target.checked)}
            />
          </RecordField>
        )}
      </RecordSectionCard>

      <RecordSectionCard title="Reason and proof" delay={4}>
        <div className="space-y-4">
          <RecordField id={`${ID}-reason`} error={errors.reason}>
            <TextAreaField
              label="Reason for the change *"
              rows={3}
              maxLength={BUSINESS_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder={
                replacing
                  ? "e.g. We moved our operating account to a new bank."
                  : "e.g. We want EUR invoices paid into our EUR account."
              }
              onChange={(event) => update("reason", event.target.value)}
            />
          </RecordField>
          <RecordField
            id={`${ID}-documents`}
            error={errors.documents}
            hint="Cancelled cheque or a letter from the bank"
          >
            <AttachmentUploader
              label="Proof of account *"
              value={values.documents}
              onChange={(files) => update("documents", files)}
              upload={businessRequestsService.uploadDocument}
              rules={BUSINESS_DOCUMENT_RULES}
              disabled={form.busy}
              onBusyChange={form.onBusyChange}
              onDownload={downloadSupportDocument}
            />
          </RecordField>
          <RecordField id={`${ID}-acknowledged`} error={errors.acknowledged}>
            <Checkbox
              label={
                replacing
                  ? "I understand payments keep going to the current account until ARB finance verifies and approves the new one."
                  : "I understand ARB won't pay into this account until ARB finance verifies and approves it."
              }
              checked={values.acknowledged}
              disabled={form.busy}
              onChange={(event) => update("acknowledged", event.target.checked)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default BankRequestForm;
