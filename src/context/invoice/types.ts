import type { InvoiceWorkflowModalProps } from "@/components/modal/invoiceModal/types";
import type { ReactNode } from "react";

export type InvoiceModalOptions = Omit<InvoiceWorkflowModalProps, "onClose">;

export interface InvoiceModalContextValue {
  openInvoiceModal: (options: InvoiceModalOptions) => void;
  closeInvoiceModal: () => void;
}

export interface InvoiceModalProviderProps {
  children: ReactNode;
}
