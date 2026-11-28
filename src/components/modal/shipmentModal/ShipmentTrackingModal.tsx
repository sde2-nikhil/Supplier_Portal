import DetailField from "@/components/common/DetailField";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalLayout from "@/components/modal/ModalLayout";
import {
  STATUS_PRESENTATION,
  STEPS,
} from "@/components/modal/shipmentModal/constants";
import type { ShipmentTrackingModalProps } from "@/components/modal/shipmentModal/types";
import Badge from "@/components/ui/Badge";
import { CheckCircleIcon, ClockIcon } from "@/components/ui/icons";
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
        <div className="space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h3 className="min-w-0 flex-1 basis-40 wrap-break-word font-semibold text-foreground">
              {shipment.id}
            </h3>
            <Badge tone={status.tone} dot className="shrink-0">
              {status.label}
            </Badge>
          </div>

          <p className="wrap-break-word text-sm text-secondary-text">
            {shipment.description || "Shipment description unavailable"}
          </p>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
            <DetailField
              label="PO reference"
              value={shipment.purchaseOrderId}
            />
            <DetailField
              label="Carrier"
              value={shipment.carrier || "Not provided"}
            />
            <DetailField
              label="Tracking reference"
              value={shipment.trackingReference || "Not provided"}
            />
            <DetailField
              label="Expected arrival"
              value={formatDate(shipment.expectedArrival) || "Not provided"}
            />
          </dl>

          <ol aria-label="Shipment tracking timeline" className="space-y-0">
            {STEPS.map((step, index) => {
              const isComplete = index < completed;

              return (
                <li
                  key={step.title}
                  className="relative flex gap-3 pb-5 last:pb-0 sm:pb-6"
                >
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2.75 top-6 h-full w-px bg-border"
                    />
                  )}
                  <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border border-success-border bg-success-surface">
                    {isComplete ? (
                      <CheckCircleIcon className="size-4 text-success-foreground" />
                    ) : (
                      <ClockIcon className="size-3 text-secondary-text" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {step.title}
                    </p>
                    <p className="mt-1 wrap-break-word text-xs text-secondary-text">
                      {isComplete ? step.detail : "Awaiting update"}
                    </p>
                    {isComplete && (
                      <p className="mt-1 text-[10px] text-secondary-text">
                        Recorded in demo timeline
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </ModalLayout>
    </Modal>
  );
};

export default ShipmentTrackingModal;
