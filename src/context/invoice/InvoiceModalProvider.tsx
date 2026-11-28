import InvoiceModal from "@/components/modal/invoiceModal/InvoiceModal";
import { InvoiceModalContext } from "@/context/invoice/invoiceModal-context";
import type {
  InvoiceModalOptions,
  InvoiceModalProviderProps,
} from "@/context/invoice/types";
import { useCallback, useState, type FC } from "react";

const InvoiceModalProvider: FC<InvoiceModalProviderProps> = ({ children }) => {
  const [modalOptions, setModalOptions] = useState<InvoiceModalOptions | null>(
    null,
  );

  const openInvoiceModal = useCallback((options: InvoiceModalOptions) => {
    setModalOptions(options);
  }, []);

  const closeInvoiceModal = useCallback(() => {
    setModalOptions(null);
  }, []);

  return (
    <InvoiceModalContext.Provider
      value={{ openInvoiceModal, closeInvoiceModal }}
    >
      {children}

      {modalOptions && (
        <InvoiceModal
          key={`${modalOptions.mode}-${modalOptions.invoice?.id ?? "new"}`}
          {...modalOptions}
          onClose={closeInvoiceModal}
        />
      )}
    </InvoiceModalContext.Provider>
  );
};

export default InvoiceModalProvider;
