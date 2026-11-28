import type { CreateShipmentNoticeFormProps } from "@/components/modal/PurchaseOrderModal/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type { TransportMode } from "@/features/shipment/types";
import { isValidIsoDate } from "@/utils/datePicker.utils";
import { formatQuantity } from "@/utils/format.utils";
import { useState, type FC, type SyntheticEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import OrderActionFormShell from "@/components/modal/PurchaseOrderModal/OrderActionFormShell";
import FilterSelect from "@/components/ui/FilterSelect";
import TextField from "@/components/ui/TextField";
import DatePicker from "@/components/ui/DatePicker";
import { transportOptions } from "@/components/modal/PurchaseOrderModal/constants";
import FileUploadField from "@/components/ui/FileUploadField";

const CreateShipmentNoticeForm: FC<CreateShipmentNoticeFormProps> = ({
  order,
  onBack,
  availableQuantity,
  onSubmit,
}) => {
  const [description, setDescription] = useState(order.product || "");
  const [quantity, setQuantity] = useState("");
  const [plannedDispatchDate, setPlannedDispatchDate] = useState("");
  const [expectedArrivalDate, setExpectedArrivalDate] = useState("");
  const [transportMode, setTransportMode] = useState<TransportMode>("road");
  const [carrier, setCarrier] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [packageCount, setPackageCount] = useState("1");
  const [sampleFile, setSampleFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const update = (callback: () => void) => {
    callback();
    setError("");
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    const cleanDescription = description.trim();
    const cleanQuantity = quantity.trim();
    const cleanCarrier = carrier.trim();
    const cleanTrackingReference = trackingReference.trim();
    const cleanPackageCount = packageCount.trim();
    const shipmentQuantity = Number(cleanQuantity);
    const packages = Number(cleanPackageCount);

    if (!Number.isFinite(availableQuantity) || availableQuantity <= 0) {
      setError("There is no remaining quantity available to ship.");
      return;
    }

    if (!cleanDescription || cleanDescription.length > 200) {
      setError("Enter a shipment description of 1 to 200 characters.");
      return;
    }

    if (
      !/^\d+(?:\.\d+)?$/.test(cleanQuantity) ||
      !Number.isFinite(shipmentQuantity) ||
      shipmentQuantity <= 0
    ) {
      setError("Enter a valid shipment quantity greater than zero.");
      return;
    }

    if (shipmentQuantity > availableQuantity) {
      setError(
        `Shipment quantity cannot exceed ${formatQuantity(availableQuantity, order.unit)}.`,
      );
      return;
    }

    if (!isValidIsoDate(plannedDispatchDate)) {
      setError("Select a valid planned dispatch date.");
      return;
    }

    if (!isValidIsoDate(expectedArrivalDate)) {
      setError("Select a valid expected arrival date.");
      return;
    }

    if (expectedArrivalDate < plannedDispatchDate) {
      setError("Expected arrival must be on or after planned dispatch.");
      return;
    }

    if (!cleanCarrier || cleanCarrier.length > 120) {
      setError("Enter a carrier name of 1 to 120 characters.");
      return;
    }

    if (cleanTrackingReference.length > 100) {
      setError("Tracking reference must be 100 characters or fewer.");
      return;
    }

    if (
      !/^\d+$/.test(cleanPackageCount) ||
      !Number.isSafeInteger(packages) ||
      packages < 1
    ) {
      setError("Enter a valid number of packages (1 or more).");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        description: cleanDescription,
        quantity: shipmentQuantity,
        plannedDispatchDate,
        expectedArrivalDate,
        transportMode,
        carrier: cleanCarrier,
        trackingReference: cleanTrackingReference,
        packageCount: packages,
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The shipment notice could not be submitted. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const orderOptions: readonly FilterOption<string>[] = [
    {
      value: order.id,
      label: `${order.id} · ${order.product || "Product not specified"}`,
    },
  ];

  return (
    <OrderActionFormShell
      order={order}
      title="Create shipment notice"
      onBack={onBack}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      submitLabel="Submit shipment"
      submitDisabled={submitting}
      submitIcon={<ArrowRightIcon className="size-4" />}
      isTitle={false}
    >
      <p className="text-sm text-secondary-text">
        Allocate goods to a shipment against an accepted purchase order.
      </p>

      <div>
        <p className="mb-2 block text-sm">Purchase order</p>
        <FilterSelect
          value={order.id}
          onChange={() => {}}
          options={orderOptions}
          label="Purchase order"
          isIcon={false}
          disabled
        />
      </div>

      <p className="text-sm text-secondary-text">
        {formatQuantity(availableQuantity, order.unit)} available to allocate
        {" · "}
        {order.product || "Product not specified"}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Shipment description"
          value={description}
          maxLength={200}
          disabled={submitting}
          onChange={(event) => update(() => setDescription(event.target.value))}
        />

        <TextField
          label="Quantity to dispatch *"
          type="text"
          inputMode="decimal"
          value={quantity}
          disabled={submitting}
          onChange={(event) => update(() => setQuantity(event.target.value))}
        />

        <DatePicker
          label="Planned dispatch *"
          value={plannedDispatchDate}
          onChange={(value) => update(() => setPlannedDispatchDate(value))}
        />

        <DatePicker
          label="Expected arrival *"
          value={expectedArrivalDate}
          minDate={plannedDispatchDate || undefined}
          onChange={(value) => update(() => setExpectedArrivalDate(value))}
        />

        <div>
          <p className="mb-2 block text-sm">Transport mode</p>
          <FilterSelect
            value={transportMode}
            onChange={(value) => update(() => setTransportMode(value))}
            options={transportOptions}
            label="Transport mode"
            isIcon={false}
            disabled={submitting}
          />
        </div>

        <TextField
          label="Carrier or forwarder *"
          value={carrier}
          maxLength={120}
          disabled={submitting}
          placeholder="Carrier name"
          onChange={(event) => update(() => setCarrier(event.target.value))}
        />

        <TextField
          label="Tracking / booking reference"
          value={trackingReference}
          maxLength={100}
          disabled={submitting}
          onChange={(event) =>
            update(() => setTrackingReference(event.target.value))
          }
        />

        <TextField
          label="Number of packages"
          type="text"
          inputMode="numeric"
          value={packageCount}
          disabled={submitting}
          onChange={(event) =>
            update(() => setPackageCount(event.target.value))
          }
        />
      </div>

      <FileUploadField
        label="Packing list or delivery challan"
        value={sampleFile}
        onChange={setSampleFile}
        disabled={submitting}
      />
    </OrderActionFormShell>
  );
};

export default CreateShipmentNoticeForm;
