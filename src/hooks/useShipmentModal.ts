import { ShipmentModalContext } from "@/context/shipment/shipmentModal-context";
import { useContext } from "react";

export const useShipmentModal = () => {
  const context = useContext(ShipmentModalContext);

  if (!context) {
    throw new Error(
      "useShipmentModal must be used inside ShipmentModalProvider.",
    );
  }

  return context;
};
