import { RfqModalContext } from "@/context/rfq/rfqModal-context";
import { useContext } from "react";

export const useRfqModal = () => {
  const context = useContext(RfqModalContext);

  if (!context) {
    throw new Error("useRfqModal must be used inside RfqModalProvider.");
  }

  return context;
};
