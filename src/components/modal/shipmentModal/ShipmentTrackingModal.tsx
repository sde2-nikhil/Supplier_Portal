import Timeline from "@/components/common/Timeline";
import { STACK } from "@/components/modal/constants";
import Modal from "@/components/modal/Modal";
import ModalDetailGrid from "@/components/modal/ModalDetailGrid";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalLayout from "@/components/modal/ModalLayout";
import ModalRecordHeader from "@/components/modal/ModalRecordHeader";
import {
  STATUS_PRESENTATION,
  STEPS,
} from "@/components/modal/shipmentModal/constants";
import type { ShipmentTrackingModalProps } from "@/components/modal/shipmentModal/types";
import { formatDate } from "@/utils/format.utils";
import type { FC } from "react";

const ShipmentTrackingModal: FC<ShipmentTrackingModalProps> = ({
  shipment,
  onClose,
  onAskQuestion,
  onUpdateDispatch,
}) => {
  const status = STATUS_PRESENTATION[shipment.status];
  const completed = Math.min(
    STEPS.length,
    Math.max(
      0,
      Number.isFinite(shipment.completedSteps)
        ? Math.floor(shipment.completedSteps)
        : 0,
    ),
  );

  return (
    <Modal open onClose={onClose} ariaLabel="Shipment tracking">
      <ModalLayout
        title="Shipment tracking"
        eyebrow="Supplier workspace"
        size="lg"
        onClose={onClose}
        footer={
          <ModalFooterActions
            alignment="right"
            actions={[
              {
                id: "ask",
                type: "button",
                variant: "secondary",
                label: "Ask about this shipment",
                onClick: onAskQuestion,
              },
              {
                id: "update",
                type: "button",
                label: "Update dispatch",
                disabled: shipment.status !== "in_transit",
                onClick: onUpdateDispatch,
              },
            ]}
          />
        }
      >
        <div className={STACK}>
          <ModalRecordHeader
            title={shipment.id}
            statusLabel={status.label}
            statusTone={status.tone}
          />

          <p className="wrap-break-word text-sm text-secondary-text">
            {shipment.description || "Shipment description unavailable"}
          </p>

          <ModalDetailGrid
            items={[
              {
                label: "PO reference",
                value: shipment.purchaseOrderId,
              },
              {
                label: "Carrier",
                value: shipment.carrier || "Not provided",
              },
              {
                label: "Tracking reference",
                value: shipment.trackingReference || "Not provided",
              },
              {
                label: "Expected arrival",
                value: formatDate(shipment.expectedArrival) || "Not provided",
              },
            ]}
          />

          <Timeline
            ariaLabel="Shipment tracking timeline"
            items={STEPS.map((step, index) => ({
              title: step.title,
              description: step.detail,
              note: "Recorded in demo timeline",
              completed: index < completed,
            }))}
          />
        </div>
      </ModalLayout>
    </Modal>
  );
};

export default ShipmentTrackingModal;
