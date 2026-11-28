import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import DatePicker from "@/components/ui/DatePicker";
import FilterSelect from "@/components/ui/FilterSelect";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import type { ShipmentUpdateInput } from "@/features/shipment/types";
import { shipmentsService } from "@/features/shipment/shipments.service";
import { isValidIsoDate } from "@/utils/datePicker.utils";
import { useId, useState, type FC, type SyntheticEvent } from "react";
import type { UpdateDispatchModalProps } from "@/components/modal/shipmentModal/types";
import { UPDATE_STATUS_OPTIONS } from "@/components/modal/shipmentModal/constants";

const UpdateDispatchModal: FC<UpdateDispatchModalProps> = ({
  shipment,
  onClose,
  onUpdated,
}) => {
  const formId = useId();
  const [status, setStatus] =
    useState<ShipmentUpdateInput["status"]>("in_transit");
  const [trackingReference, setTrackingReference] = useState(
    shipment.trackingReference ?? "",
  );
  const [expectedArrival, setExpectedArrival] = useState(
    shipment.expectedArrival ?? "",
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const cleanTracking = trackingReference.trim();
    const cleanNote = note.trim();

    if (!cleanTracking || cleanTracking.length > 100) {
      setError("Enter a tracking reference of up to 100 characters.");
      return;
    }

    if (!isValidIsoDate(expectedArrival)) {
      setError("Select a valid expected arrival date.");
      return;
    }

    if (!cleanNote || cleanNote.length > 500) {
      setError("Enter an update note of up to 500 characters.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await shipmentsService.updateDispatch(shipment.id, {
        status,
        trackingReference: cleanTracking,
        expectedArrival,
        note: cleanNote,
      });
      onUpdated?.();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The dispatch update could not be saved. Please try again.",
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
      ariaLabel="Update shipment dispatch"
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title="Update shipment"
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
                id: "save",
                type: "submit",
                form: formId,
                label: "Save reported update",
                disabled: busy,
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
        >
          <p className="text-sm text-secondary-text">
            Supplier reported updates for {shipment.id}.
          </p>

          <fieldset disabled={busy} className="space-y-4 border-0 p-0">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Shipment status
              </label>
              <FilterSelect
                value={status}
                onChange={setStatus}
                options={UPDATE_STATUS_OPTIONS}
                label="Shipment status"
                isIcon={false}
                disabled={busy}
              />
            </div>

            <TextField
              label="Tracking reference *"
              value={trackingReference}
              maxLength={100}
              onChange={(event) => setTrackingReference(event.target.value)}
            />

            <DatePicker
              label="Expected arrival *"
              value={expectedArrival}
              onChange={setExpectedArrival}
            />

            <TextAreaField
              label="Update note *"
              value={note}
              maxLength={500}
              rows={4}
              onChange={(event) => setNote(event.target.value)}
            />
          </fieldset>
        </ModalFormShell>
      </ModalLayout>
    </Modal>
  );
};

export default UpdateDispatchModal;
