import OrderActionFormShell from "@/components/modal/PurchaseOrderModal/OrderActionFormShell";
import type { OrderActionProps } from "@/components/modal/PurchaseOrderModal/types";
import Checkbox from "@/components/ui/Checkbox";
import DatePicker from "@/components/ui/DatePicker";
import FileUploadField from "@/components/ui/FileUploadField";
import { CheckMarkIcon } from "@/components/ui/icons";
import { isValidIsoDate } from "@/utils/datePicker.utils";
import { useState, type FC, type SyntheticEvent } from "react";

const AcceptPurchaseOrderForm: FC<OrderActionProps> = ({
  order,
  onBack,
  onSubmit,
}) => {
  const [dispatchDate, setDispatchDate] = useState("");
  const [arrivalDate, setArrivalDate] = useState(() =>
    isValidIsoDate(order.deliveryDate) ? order.deliveryDate : "",
  );
  const [sampleFile, setSampleFile] = useState<File | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!isValidIsoDate(dispatchDate)) {
      setError("Select a valid promised dispatch date.");
      return;
    }

    if (!isValidIsoDate(arrivalDate)) {
      setError("Select a valid expected arrival date.");
      return;
    }

    if (arrivalDate < dispatchDate) {
      setError("Expected arrival date must be on or after the dispatch date.");
      return;
    }

    if (!acceptedTerms) {
      setError("Accept the released order terms before continuing.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        promisedDispatchDate: dispatchDate,
        expectedArrivalDate: arrivalDate,
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Acceptance could not be submitted. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OrderActionFormShell
      order={order}
      title="Accept purchase order"
      isTitle={false}
      onBack={onBack}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      submitLabel="Confirm acceptance"
      submitDisabled={submitting}
      submitIcon={<CheckMarkIcon className="size-5 sm:size-4" />}
    >
      <p className="text-sm text-secondary-text">
        Confirm {order.id} and share your delivery commitment.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker
          label="Promised dispatch date *"
          value={dispatchDate}
          onChange={setDispatchDate}
        />

        <DatePicker
          label="Expected arrival date *"
          value={arrivalDate}
          onChange={setArrivalDate}
          minDate={dispatchDate || undefined}
        />
      </div>

      <FileUploadField
        label="Proforma invoice or supplier sales order"
        value={sampleFile}
        onChange={setSampleFile}
        disabled={submitting}
      />

      <Checkbox
        checked={acceptedTerms}
        onChange={(event) => setAcceptedTerms(event.target.checked)}
        label="I accept the released order terms and quantities."
        className="-mt-1.5"
      />
    </OrderActionFormShell>
  );
};

export default AcceptPurchaseOrderForm;
