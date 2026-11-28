import CreateShipmentModal from "@/components/modal/shipmentModal/CreateShipmentModal";
import ShipmentTrackingModal from "@/components/modal/shipmentModal/ShipmentTrackingModal";
import UpdateDispatchModal from "@/components/modal/shipmentModal/UpdateDispatchModal";
import { ShipmentModalContext } from "@/context/shipment/shipmentModal-context";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import type { Shipment } from "@/features/shipment/types";
import { useCallback, useState, type FC } from "react";
import type {
  ActiveModal,
  ShipmentModalProviderProps,
} from "@/context/shipment/types";

const ShipmentModalProvider: FC<ShipmentModalProviderProps> = ({
  children,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const { openSupportTicket } = useSupportTicketModal();

  const openCreateShipment = useCallback((onUpdated?: () => void) => {
    setActiveModal({ type: "create", onUpdated });
  }, []);

  const openShipmentTracking = useCallback(
    (shipment: Shipment, onUpdated?: () => void) => {
      setActiveModal({ type: "tracking", shipment, onUpdated });
    },
    [],
  );

  const closeShipmentModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const openUpdate = (shipment: Shipment, onUpdated?: () => void) => {
    if (shipment.status !== "in_transit") return;
    setActiveModal({ type: "update", shipment, onUpdated });
  };

  const raiseShipmentQuery = (shipment: Shipment, onUpdated?: () => void) => {
    closeShipmentModal();
    openSupportTicket({
      title: "Shipment query",
      description: "Ask ARB support about this shipment.",
      initialSubject: `Query about shipment ${shipment.id}`,
      initialCategory: "shipment",
      initialRelatedDocument: shipment.id,
      onCreated: onUpdated,
    });
  };

  return (
    <ShipmentModalContext.Provider
      value={{
        openCreateShipment,
        openShipmentTracking,
        closeShipmentModal,
      }}
    >
      {children}

      {activeModal?.type === "create" && (
        <CreateShipmentModal
          onClose={closeShipmentModal}
          onCreated={activeModal.onUpdated}
        />
      )}

      {activeModal?.type === "tracking" && (
        <ShipmentTrackingModal
          key={activeModal.shipment.id}
          shipment={activeModal.shipment}
          onClose={closeShipmentModal}
          onAskQuestion={() =>
            raiseShipmentQuery(activeModal.shipment, activeModal.onUpdated)
          }
          onUpdateDispatch={() =>
            openUpdate(activeModal.shipment, activeModal.onUpdated)
          }
        />
      )}

      {activeModal?.type === "update" && (
        <UpdateDispatchModal
          key={activeModal.shipment.id}
          shipment={activeModal.shipment}
          onClose={closeShipmentModal}
          onUpdated={activeModal.onUpdated}
        />
      )}
    </ShipmentModalContext.Provider>
  );
};

export default ShipmentModalProvider;
