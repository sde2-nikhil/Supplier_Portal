import PageNotice from "@/components/common/PageNotice";
import OrderActionFormShell from "@/components/modal/PurchaseOrderModal/OrderActionFormShell";
import ReasonField from "@/components/modal/PurchaseOrderModal/ReasonField";
import type { OrderActionProps } from "@/components/modal/PurchaseOrderModal/types";
import { ClockIcon, SendIcon } from "@/components/ui/icons";
import { useState, type FC, type SyntheticEvent } from "react";

const DeclinePurchaseOrderForm: FC<OrderActionProps> = ({
  order,
  onBack,
  onSubmit,
}) => {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    const trimmedReason = reason.trim();

    if (!trimmedReason) {
      setError("Enter a reason before declining this order.");
      return;
    }

    if (trimmedReason.length > 500) {
      setError("The reason must be 500 characters or fewer.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await onSubmit(trimmedReason);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The decline request could not be sent. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OrderActionFormShell
      order={order}
      title="Decline purchase order"
      onBack={onBack}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      submitLabel="Send to buyer"
      submitDisabled={submitting}
      submitIcon={<SendIcon className="size-4" />}
    >
      <ReasonField value={reason} onChange={setReason} />
      <PageNotice icon={ClockIcon} className="-mt-1.5">
        ARB will review your response. An order change requires a released
        amendment.
      </PageNotice>
    </OrderActionFormShell>
  );
};

export default DeclinePurchaseOrderForm;
