import { PurchaseOrderModalContext } from "@/context/purchase-order/purchaseOrderModal-context";
import { useContext } from "react";

export const usePurchaseOrderModal = () => {
  const context = useContext(PurchaseOrderModalContext);
  if (!context) {
    throw new Error(
      "usePurchaseOrderModal must be used inside PurchaseOrderModalProvider.",
    );
  }
  return context;
};
