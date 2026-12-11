import { SendIcon } from "@/assets/icons/icons";
import CountrySelectField from "@/components/common/CountrySelectField";
import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordFormShell from "@/components/record/RecordFormShell";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { submitRequestForm } from "@/features/business-settings/components/forms/submitRequestForm";
import {
  ADDRESS_USAGE_LABELS,
  ADDRESS_USAGE_OPTIONS,
  BUSINESS_LIMITS,
} from "@/features/business-settings/requestConstants";
import {
  formatAddress,
  validateAddressRequest,
} from "@/features/business-settings/requestUtils";
import type {
  AddressRequestValues,
  BusinessAddress,
  BusinessRequestFormProps,
} from "@/features/business-settings/types";
import { usePoActionForm } from "@/features/purchase-order/usePoActionForm";
import { type FC } from "react";

const ID = "address-request";

interface AddressRequestFormProps extends BusinessRequestFormProps<AddressRequestValues> {
  addresses: readonly BusinessAddress[];
  editing: BusinessAddress | null;
}

const AddressRequestForm: FC<AddressRequestFormProps> = ({
  initialValues,
  addresses,
  editing,
  submitLabel,
  onSubmit,
  onDone,
  onCancel,
  onReload,
}) => {
  const form = usePoActionForm<AddressRequestValues>(initialValues, ID);
  const { values, errors, update } = form;
  const hasRegistered = addresses.some(
    (address) => address.usage === "registered" && address.id !== editing?.id,
  );
  const usageOptions = ADDRESS_USAGE_OPTIONS.map((option) =>
    option.value === "registered" && hasRegistered
      ? { ...option, disabled: true, description: "You already have one" }
      : option,
  );

  return (
    <RecordFormShell
      dirty={form.dirty}
      busy={form.busy}
      error={form.error}
      onReload={onReload}
      onCancel={onCancel}
      submitLabel={submitLabel}
      submitIcon={<SendIcon className="size-4" />}
      footerNote="ARB checks addresses within 2 days"
      leaveTitle="Discard this address?"
      onSubmit={(allowNavigation) =>
        submitRequestForm(
          form,
          (v) => validateAddressRequest(v, addresses, editing),
          onSubmit,
          onDone,
          allowNavigation,
        )
      }
    >
      {editing ? (
        <RecordCallout
          tone="info"
          title={`Changing ${editing.label} (${ADDRESS_USAGE_LABELS[editing.usage]})`}
          meta={formatAddress(editing)}
        >
          The current address stays in use for orders and invoices until ARB
          approves the change.
        </RecordCallout>
      ) : (
        <RecordCallout tone="info" title="New addresses are checked before use">
          ARB may ask for a lease or utility bill. You can keep up to{" "}
          {BUSINESS_LIMITS.maxAddresses} addresses.
        </RecordCallout>
      )}

      <RecordSectionCard title="What is this address for?" delay={1}>
        <RecordField id={`${ID}-usage`} error={errors.usage}>
          <RecordChoiceCards
            label="Address type"
            hideLabel
            value={values.usage}
            options={usageOptions}
            disabled={form.busy}
            onChange={(value) => update("usage", value)}
          />
        </RecordField>
      </RecordSectionCard>

      <RecordSectionCard title="Address" delay={2}>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordField
            id={`${ID}-label`}
            error={errors.label}
            className="sm:col-span-2"
          >
            <TextField
              label="Short name *"
              value={values.label}
              maxLength={BUSINESS_LIMITS.maxLabel}
              placeholder="e.g. Warehouse 3"
              disabled={form.busy}
              onChange={(event) => update("label", event.target.value)}
            />
          </RecordField>
          <RecordField
            id={`${ID}-address`}
            error={errors.address}
            className="sm:col-span-2"
          >
            <TextAreaField
              label="Street address *"
              rows={2}
              maxLength={BUSINESS_LIMITS.maxAddress}
              value={values.address}
              autoComplete="street-address"
              disabled={form.busy}
              onChange={(event) => update("address", event.target.value)}
            />
          </RecordField>
          <RecordField id={`${ID}-city`} error={errors.city}>
            <TextField
              label="City *"
              value={values.city}
              maxLength={BUSINESS_LIMITS.maxCity}
              autoComplete="address-level2"
              disabled={form.busy}
              onChange={(event) => update("city", event.target.value)}
            />
          </RecordField>
          <RecordField id={`${ID}-postalCode`} error={errors.postalCode}>
            <TextField
              label="Postal code *"
              value={values.postalCode}
              maxLength={BUSINESS_LIMITS.maxPostalCode}
              autoComplete="postal-code"
              disabled={form.busy}
              onChange={(event) => update("postalCode", event.target.value)}
            />
          </RecordField>
          <RecordField
            id={`${ID}-country`}
            error={errors.country}
            className="sm:col-span-2"
          >
            <CountrySelectField
              label="Country *"
              name="country"
              value={values.country}
              disabled={form.busy}
              onChange={(value) => update("country", value)}
            />
          </RecordField>
        </div>
      </RecordSectionCard>

      <RecordSectionCard title="Why are you making this change?" delay={3}>
        <RecordField id={`${ID}-reason`} error={errors.reason}>
          <TextAreaField
            label="Reason *"
            rows={3}
            maxLength={BUSINESS_LIMITS.maxReason}
            showCount
            value={values.reason}
            disabled={form.busy}
            placeholder="e.g. We moved dispatch to a larger warehouse."
            onChange={(event) => update("reason", event.target.value)}
          />
        </RecordField>
      </RecordSectionCard>
    </RecordFormShell>
  );
};

export default AddressRequestForm;
