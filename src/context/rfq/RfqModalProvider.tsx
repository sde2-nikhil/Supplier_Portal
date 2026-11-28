import RfqQuotationModal from "@/components/modal/rfqModal/RfqQuotationModal";
import { RfqModalContext } from "@/context/rfq/rfqModal-context";
import type { RfqModalProviderProps } from "@/context/rfq/types";
import type { RfqItem } from "@/features/rfq/types";
import { useCallback, useState, type FC } from "react";

const RfqModalProvider: FC<RfqModalProviderProps> = ({ children }) => {
  const [selectedRfq, setSelectedRfq] = useState<RfqItem | null>(null);
  const [onUpdated, setOnUpdated] = useState<(() => void) | null>(null);

  const openRfq = useCallback((rfq: RfqItem, onRefresh?: () => void) => {
    setSelectedRfq(rfq);
    setOnUpdated(() => onRefresh ?? null);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedRfq(null);
    setOnUpdated(null);
  }, []);

  return (
    <RfqModalContext.Provider value={{ openRfq }}>
      {children}
      {selectedRfq && (
        <RfqQuotationModal
          key={selectedRfq.id}
          rfq={selectedRfq}
          onClose={closeModal}
          onUpdated={() => onUpdated?.()}
        />
      )}
    </RfqModalContext.Provider>
  );
};

export default RfqModalProvider;
