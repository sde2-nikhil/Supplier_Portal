import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalLayout from "@/components/modal/ModalLayout";
import AcceptPurchaseOrderForm from "@/components/modal/PurchaseOrderModal/AcceptPurchaseOrderForm";
import CreateShipmentNoticeForm from "@/components/modal/PurchaseOrderModal/CreateShipmentNoticeForm";
import DeclinePurchaseOrderForm from "@/components/modal/PurchaseOrderModal/DeclinePurchaseOrderForm";
import PurchaseOrderDetails from "@/components/modal/PurchaseOrderModal/PurchaseOrderDetails";
import RequestOrderChangeForm from "@/components/modal/PurchaseOrderModal/RequestOrderChangeForm";
import type {
  OrderAcceptance,
  OrderChangeRequest,
} from "@/components/modal/PurchaseOrderModal/types";
import { CheckMarkIcon, TruckIcon } from "@/components/ui/icons";
import { PurchaseOrderModalContext } from "@/context/purchase-order/purchaseOrderModal-context";
import type {
  ModalView,
  OrderActionState,
  PurchaseOrderModalProviderProps,
} from "@/context/purchase-order/types";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type { ShipmentNoticeRequest } from "@/features/shipment/types";
import { useCallback, useState, type FC } from "react";

const PurchaseOrderModalProvider: FC<PurchaseOrderModalProviderProps> = ({
  children,
  onAcceptOrder,
  onDeclineOrder,
  onRequestOrderChange,
  onCreateShipment,
}) => {
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrderRow | null>(
    null,
  );
  const [view, setView] = useState<ModalView>("details");
  const [action, setAction] = useState<OrderActionState>(null);

  const openPurchaseOrder = useCallback((order: PurchaseOrderRow) => {
    setSelectedOrder(order);
    setView("details");
  }, []);

  const closeModal = useCallback(() => {
    if (action) return;
    setSelectedOrder(null);
    setView("details");
  }, [action]);

  const status = selectedOrder?.status.trim().toLowerCase() ?? "";
  const quantity = selectedOrder?.quantity ?? 0;
  const allocated = selectedOrder?.dispatchAllocated ?? 0;
  const availableQuantity =
    Number.isFinite(quantity) && Number.isFinite(allocated)
      ? Math.max(0, quantity - Math.max(0, allocated))
      : 0;

  const isOrderAcceptance = (
    value: OrderAcceptance | string | OrderChangeRequest,
  ): value is OrderAcceptance =>
    typeof value !== "string" && "promisedDispatchDate" in value;

  const isOrderChangeRequest = (
    value: OrderAcceptance | string | OrderChangeRequest,
  ): value is OrderChangeRequest =>
    typeof value !== "string" && "field" in value;

  const handleAcceptForm = async (
    value: OrderAcceptance | string | OrderChangeRequest,
  ) => {
    if (
      !selectedOrder ||
      !onAcceptOrder ||
      !isOrderAcceptance(value) ||
      action
    ) {
      throw new Error("Order acceptance is unavailable.");
    }

    setAction("accept");
    try {
      await onAcceptOrder(selectedOrder, value);
      setSelectedOrder(null);
      setView("details");
    } finally {
      setAction(null);
    }
  };

  const handleDeclineForm = async (
    value: OrderAcceptance | string | OrderChangeRequest,
  ) => {
    if (
      !selectedOrder ||
      !onDeclineOrder ||
      typeof value !== "string" ||
      action
    ) {
      throw new Error("Order decline is unavailable.");
    }

    setAction("decline");
    try {
      await onDeclineOrder(selectedOrder, value);
      setSelectedOrder(null);
      setView("details");
    } finally {
      setAction(null);
    }
  };

  const handleChangeForm = async (
    value: OrderAcceptance | string | OrderChangeRequest,
  ) => {
    if (
      !selectedOrder ||
      !onRequestOrderChange ||
      !isOrderChangeRequest(value) ||
      action
    ) {
      throw new Error("Order change requests are unavailable.");
    }

    setAction("change");
    try {
      await onRequestOrderChange(selectedOrder, value);
      setSelectedOrder(null);
      setView("details");
    } finally {
      setAction(null);
    }
  };

  const handleShipmentForm = async (shipment: ShipmentNoticeRequest) => {
    if (!selectedOrder || !onCreateShipment || !canCreateShipment || action) {
      throw new Error("Shipment creation is unavailable for this order.");
    }

    setAction("shipment");
    try {
      await onCreateShipment(selectedOrder, shipment);
      setSelectedOrder(null);
      setView("details");
    } finally {
      setAction(null);
    }
  };

  const canCreateShipment = status === "in_progress" && availableQuantity > 0;

  const showShipmentButton = [
    "in_progress",
    "partially_received",
    "completed",
  ].includes(status);

  return (
    <PurchaseOrderModalContext.Provider value={{ openPurchaseOrder }}>
      {children}
      <Modal
        open={selectedOrder !== null}
        onClose={closeModal}
        ariaLabel="Purchase order detail"
        closeOnBackdrop={!action}
        closeOnEscape={!action}
      >
        <ModalLayout
          title={
            view === "accept"
              ? "Accept purchase order"
              : view === "decline"
                ? "Decline purchase order"
                : view === "change"
                  ? "Request an order change"
                  : view === "shipment"
                    ? "Create shipment notice"
                    : "Purchase order detail"
          }
          eyebrow="Supplier workspace"
          size="lg"
          onClose={closeModal}
          footer={
            view !== "details" || !selectedOrder ? undefined : (
              <ModalFooterActions
                alignment="right"
                actions={
                  status === "awaiting_acceptance"
                    ? [
                        {
                          id: "decline",
                          type: "button",
                          variant: "secondary",
                          label: "Decline with reason",
                          onClick: () => setView("decline"),
                        },
                        {
                          id: "accept",
                          type: "button",
                          label: "Accept order",
                          icon: <CheckMarkIcon className="size-4" />,
                          onClick: () => setView("accept"),
                        },
                      ]
                    : showShipmentButton
                      ? [
                          {
                            id: "close",
                            type: "button",
                            variant: "secondary",
                            label: "Close",
                            onClick: closeModal,
                          },
                          {
                            id: "create-shipment",
                            type: "button",
                            label: "Create shipment",
                            icon: <TruckIcon className="size-4" />,
                            disabled: !canCreateShipment,
                            onClick: () => setView("shipment"),
                          },
                        ]
                      : []
                }
              />
            )
          }
        >
          {selectedOrder &&
            (view === "accept" ? (
              <AcceptPurchaseOrderForm
                order={selectedOrder}
                onBack={() => setView("details")}
                onSubmit={handleAcceptForm}
              />
            ) : view === "decline" ? (
              <DeclinePurchaseOrderForm
                order={selectedOrder}
                onBack={() => setView("details")}
                onSubmit={handleDeclineForm}
              />
            ) : view === "change" ? (
              <RequestOrderChangeForm
                order={selectedOrder}
                onBack={() => setView("details")}
                onSubmit={handleChangeForm}
              />
            ) : view === "shipment" ? (
              <CreateShipmentNoticeForm
                order={selectedOrder}
                availableQuantity={availableQuantity}
                onBack={() => setView("details")}
                onSubmit={handleShipmentForm}
              />
            ) : (
              <PurchaseOrderDetails
                order={selectedOrder}
                onRequestChange={() => setView("change")}
              />
            ))}
        </ModalLayout>
      </Modal>
    </PurchaseOrderModalContext.Provider>
  );
};

export default PurchaseOrderModalProvider;
