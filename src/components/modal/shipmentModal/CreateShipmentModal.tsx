import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import DatePicker from "@/components/ui/DatePicker";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import TextField from "@/components/ui/TextField";
import { transportOptions } from "@/components/modal/PurchaseOrderModal/constants";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  CreateShipmentInput,
  ShipmentOrderOption,
  TransportMode,
} from "@/features/shipment/types";
import { shipmentsService } from "@/features/shipment/shipments.service";
import { MAX_FILE_SIZE } from "@/constants/file";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import { formatQuantity } from "@/utils/format.utils";
import { CubeIcon } from "@/components/ui/icons";
import {
  useEffect,
  useId,
  useState,
  type FC,
  type SyntheticEvent,
} from "react";
import type { CreateShipmentModalProps } from "@/components/modal/shipmentModal/types";
import PageNotice from "@/components/common/PageNotice";
import FieldLabel from "@/components/common/FieldLabel";
import { BUS_GRID, STACK } from "@/components/modal/constants";

const CreateShipmentModal: FC<CreateShipmentModalProps> = ({
  onClose,
  onCreated,
}) => {
  const formId = useId();
  const [options, setOptions] = useState<ShipmentOrderOption[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [plannedDispatchDate, setPlannedDispatchDate] = useState("");
  const [expectedArrivalDate, setExpectedArrivalDate] = useState("");
  const [transportMode, setTransportMode] = useState<TransportMode>("road");
  const [carrier, setCarrier] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [packageCount, setPackageCount] = useState("1");
  const [document, setDocument] = useState<File | null>(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    shipmentsService
      .getCreateOrderOptions(controller.signal)
      .then((result) => {
        setOptions(result);
        setSelectedOrderId((current) =>
          result.some((option) => option.order.id === current)
            ? current
            : (result[0]?.order.id ?? ""),
        );
        setLoadError("");
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setLoadError(
          caught instanceof Error
            ? caught.message
            : "Purchase orders could not be loaded.",
        );
      });

    return () => controller.abort();
  }, [loadAttempt]);

  const selectedOption = options.find(
    (option) => option.order.id === selectedOrderId,
  );
  const orderOptions: readonly FilterOption<string>[] = options.map(
    ({ order }) => ({
      value: order.id,
      label: `${order.id} · ${order.product || "Product not specified"}`,
    }),
  );

  useEffect(() => {
    if (selectedOption) {
      setDescription(selectedOption.order.product || "");
      setQuantity("");
    }
  }, [selectedOption?.order.id]);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setError("");

    if (!selectedOption) {
      setError("Choose a purchase order with available quantity.");
      return;
    }

    const cleanQuantity = quantity.trim();
    const parsedQuantity = Number(cleanQuantity);
    const parsedPackages = Number(packageCount.trim());

    if (
      !/^\d+(?:\.\d+)?$/.test(cleanQuantity) ||
      !Number.isFinite(parsedQuantity) ||
      parsedQuantity <= 0 ||
      parsedQuantity > selectedOption.availableQuantity
    ) {
      setError(
        `Enter a quantity greater than zero, up to ${formatQuantity(
          selectedOption.availableQuantity,
          selectedOption.order.unit,
        )}.`,
      );
      return;
    }

    if (!description.trim() || description.trim().length > 200) {
      setError("Enter a shipment description of up to 200 characters.");
      return;
    }

    if (
      !isValidIsoDate(plannedDispatchDate) ||
      plannedDispatchDate < getTodayIsoDate() ||
      !isValidIsoDate(expectedArrivalDate) ||
      expectedArrivalDate < plannedDispatchDate
    ) {
      setError("Check the planned dispatch and expected arrival dates.");
      return;
    }

    if (!carrier.trim() || carrier.trim().length > 120) {
      setError("Enter a carrier name of up to 120 characters.");
      return;
    }

    if (
      !/^\d+$/.test(packageCount.trim()) ||
      !Number.isSafeInteger(parsedPackages) ||
      parsedPackages < 1
    ) {
      setError("Enter a valid package count of at least one.");
      return;
    }

    if (trackingReference.trim().length > 100 || fileError) {
      setError(
        fileError || "Tracking reference must be 100 characters or fewer.",
      );
      return;
    }

    const input: CreateShipmentInput = {
      purchaseOrderId: selectedOption.order.id,
      description: description.trim(),
      quantity: parsedQuantity,
      plannedDispatchDate,
      expectedArrivalDate,
      transportMode,
      carrier: carrier.trim(),
      trackingReference: trackingReference.trim(),
      packageCount: parsedPackages,
      packingDocumentName: document?.name,
    };

    setBusy(true);
    try {
      await shipmentsService.createShipment(input);
      onCreated?.();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The shipment could not be created. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      ariaLabel="Create shipment notice"
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title="Create shipment notice"
        eyebrow="Supplier workspace"
        size="lg"
        onClose={() => {
          if (!busy) onClose();
        }}
        footer={
          <ModalFooterActions
            alignment="right"
            actions={[
              {
                id: "cancel",
                type: "button",
                variant: "secondary",
                label: "Cancel",
                disabled: busy,
                onClick: onClose,
              },
              {
                id: "submit",
                type: "submit",
                form: formId,
                label: "Submit shipment",
                disabled: busy || !selectedOption,
                loading: busy,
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
          className="space-y-0"
        >
          <div className={STACK}>
            <p className="text-sm text-secondary-text">
              Allocate goods to a shipment against an accepted purchase order.
            </p>

            {loadError ? (
              <div
                role="alert"
                className="flex flex-col gap-2 text-sm text-danger"
              >
                <p>{loadError}</p>
                <button
                  type="button"
                  className="self-start font-medium underline"
                  onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                >
                  Retry loading purchase orders
                </button>
              </div>
            ) : options.length === 0 ? (
              <p className="rounded-lg border border-border p-3 text-sm text-secondary-text sm:p-4">
                No in-progress purchase orders have quantity available to ship.
              </p>
            ) : (
              <>
                <fieldset
                  disabled={busy}
                  className={`${STACK} min-w-0 border-0 p-0`}
                >
                  <div>
                    <FieldLabel label="Purchase order *" />
                    <FilterSelect
                      value={selectedOrderId}
                      onChange={setSelectedOrderId}
                      options={orderOptions}
                      label="Purchase order"
                      isIcon={false}
                      disabled={busy}
                    />
                  </div>

                  {selectedOption && (
                    <PageNotice icon={CubeIcon} className="-mt-1">
                      {formatQuantity(
                        selectedOption.availableQuantity,
                        selectedOption.order.unit,
                      )}{" "}
                      available to allocate ·{" "}
                      {selectedOption.order.product || "Product not specified"}
                    </PageNotice>
                  )}

                  <div className={BUS_GRID}>
                    <TextField
                      label="Shipment description"
                      value={description}
                      maxLength={200}
                      onChange={(event) => setDescription(event.target.value)}
                    />
                    <TextField
                      label="Quantity to dispatch *"
                      type="text"
                      inputMode="decimal"
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                    />
                    <DatePicker
                      label="Planned dispatch *"
                      value={plannedDispatchDate}
                      minDate={getTodayIsoDate()}
                      onChange={setPlannedDispatchDate}
                    />
                    <DatePicker
                      label="Expected arrival *"
                      value={expectedArrivalDate}
                      minDate={plannedDispatchDate || getTodayIsoDate()}
                      onChange={setExpectedArrivalDate}
                    />
                    <div>
                      <FieldLabel label="Transport mode" />
                      <FilterSelect
                        value={transportMode}
                        onChange={setTransportMode}
                        options={transportOptions}
                        label="Transport mode"
                        isIcon={false}
                        disabled={busy}
                      />
                    </div>
                    <TextField
                      label="Carrier or forwarder *"
                      value={carrier}
                      maxLength={120}
                      placeholder="Carrier name"
                      onChange={(event) => setCarrier(event.target.value)}
                    />
                    <TextField
                      label="Tracking / booking reference"
                      value={trackingReference}
                      maxLength={100}
                      onChange={(event) =>
                        setTrackingReference(event.target.value)
                      }
                    />
                    <TextField
                      label="Number of packages"
                      type="text"
                      inputMode="numeric"
                      value={packageCount}
                      onChange={(event) => setPackageCount(event.target.value)}
                    />
                  </div>
                </fieldset>

                <FileUploadField
                  label="Packing list or delivery challan"
                  value={document}
                  disabled={busy}
                  onChange={(file) => {
                    const invalid = file && file.size > MAX_FILE_SIZE;
                    setFileError(
                      invalid ? "Choose a file smaller than 10 MB." : "",
                    );
                    setDocument(invalid ? null : file);
                  }}
                />
                {fileError && (
                  <p role="alert" className="text-sm text-danger">
                    {fileError}
                  </p>
                )}
              </>
            )}
          </div>
        </ModalFormShell>
      </ModalLayout>
    </Modal>
  );
};

export default CreateShipmentModal;
