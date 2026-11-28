import { InvoiceModalContext } from "@/context/invoice/invoiceModal-context";
import { useContext } from "react";

export const useInvoiceModal = () => {
  const context = useContext(InvoiceModalContext);

  if (!context) {
    throw new Error(
      "useInvoiceModal must be used inside InvoiceModalProvider.",
    );
  }

  return context;
};
