import PageNotice from "@/components/common/PageNotice";
import { changeOptions } from "@/components/modal/PurchaseOrderModal/constants";
import OrderActionFormShell from "@/components/modal/PurchaseOrderModal/OrderActionFormShell";
import ReasonField from "@/components/modal/PurchaseOrderModal/ReasonField";
import type {
  OrderActionProps,
  OrderChangeField,
} from "@/components/modal/PurchaseOrderModal/types";
import FilterSelect from "@/components/ui/FilterSelect";
import { ClockIcon, SendIcon } from "@/components/ui/icons";
import TextField from "@/components/ui/TextField";
import { normalizeDeliveryDate } from "@/utils/datePicker.utils";
import { useState, type FC, type SyntheticEvent } from "react";

const RequestOrderChangeForm: FC<OrderActionProps> = ({
  order,
  onBack,
  onSubmit,
}) => {
  const [field, setField] = useState<OrderChangeField>("deliveryDate");
  const [proposedValue, setProposedValue] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    const trimmedValue = proposedValue.trim();
    const trimmedReason = reason.trim();

    if (!trimmedValue || !trimmedReason) {
      setError("Complete the proposed value and reason before submitting.");
      return;
    }

    if (trimmedReason.length > 500) {
      setError("The reason must be 500 characters or fewer.");
      return;
    }

    let normalizedValue = trimmedValue;

    if (field === "deliveryDate") {
      const deliveryDate = normalizeDeliveryDate(trimmedValue);

      if (!deliveryDate) {
        setError("Enter a valid date in DD-MM-YYYY or YYYY-MM-DD format.");
        return;
      }

      normalizedValue = deliveryDate;
    }

    if (field === "quantity") {
      const quantity = Number(trimmedValue);

      if (
        !/^\d+(?:\.\d+)?$/.test(trimmedValue) ||
        !Number.isFinite(quantity) ||
        quantity < 1
      ) {
        setError("Enter a valid quantity of 1 or more.");
        return;
      }
    }

    if (field === "price") {
      const price = Number(trimmedValue);

      if (
        !/^\d+(?:\.\d{1,2})?$/.test(trimmedValue) ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        setError("Enter a valid price with no more than two decimal places.");
        return;
      }
    }

    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        field,
        proposedValue: proposedValue.trim(),
        reason: reason.trim(),
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The change request could not be sent. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OrderActionFormShell
      order={order}
      title="Request an order change"
      onBack={onBack}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      submitLabel="Send to buyer"
      submitDisabled={submitting}
      submitIcon={<SendIcon className="size-4" />}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 block text-sm">Change requested</p>
          <FilterSelect
            value={field}
            onChange={(value) => {
              setField(value);
              setProposedValue("");
            }}
            options={changeOptions}
            label="Change requested"
            isIcon={false}
          />
        </div>

        <TextField
          id="proposed-order-value"
          label="Proposed value *"
          type="text"
          required
          value={proposedValue}
          onChange={(event) => setProposedValue(event.target.value)}
          className="text-sm"
        />
      </div>

      <ReasonField value={reason} onChange={setReason} />

      <PageNotice icon={ClockIcon} className="-mt-1">
        ARB will review your response. An order change requires a released
        amendment.
      </PageNotice>
    </OrderActionFormShell>
  );
};

export default RequestOrderChangeForm;
