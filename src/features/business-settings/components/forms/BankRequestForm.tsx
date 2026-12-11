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
  BusinessRequestFormProps,
} from "@/features/business-settings/types";
import { normalized } from "@/features/business-settings/utils";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { downloadSupportDocument } from "@/features/support/utils";
import { isCurrencyCode } from "@/utils/currency.utils";
import { type FC } from "react";

const ID = "bank-request";

interface BankRequestFormProps extends BusinessRequestFormProps<BankRequestValues> {
  active: BankAccount | null;
  companyName: string;
}

const BankRequestForm: FC<BankRequestFormProps> = ({
  initialValues,
  active,
  companyName,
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
    active !== null && values.currency !== active.currency;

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
      leaveTitle="Discard this bank change?"
      onSubmit={(allowNavigation) =>
        submitRequestForm(
          form,
          (v) => validateBankRequest(v, active),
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

      {active && (
        <RecordCallout
          tone="neutral"
          title={`Payments go to ${active.bankName} ···· ${active.accountLast4} until this is approved`}
        >
          Payments already scheduled are not moved to the new account.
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
                ? `Your current account is in ${active?.currency}. Invoices will be paid in the new currency.`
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

      <RecordSectionCard title="Reason and proof" delay={3}>
        <div className="space-y-4">
          <RecordField id={`${ID}-reason`} error={errors.reason}>
            <TextAreaField
              label="Reason for the change *"
              rows={3}
              maxLength={BUSINESS_LIMITS.maxReason}
              showCount
              value={values.reason}
              disabled={form.busy}
              placeholder="e.g. We moved our operating account to a new bank."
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
              label="I understand payments keep going to the current account until ARB finance verifies and approves the new one."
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
