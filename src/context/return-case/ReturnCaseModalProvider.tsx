import ReturnCreditModal from "@/components/modal/invoiceModal/ReturnCreditModal";
import { ReturnCaseModalContext } from "@/context/return-case/returnCaseModal-context";
import type { ReturnCaseModalProviderProps } from "@/context/return-case/types";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { invoicesService } from "@/features/invoice/invoices.service";
import type { CreditNoteInput, InvoiceReturn } from "@/features/invoice/types";
import { useCallback, useState, type FC } from "react";

interface ActiveReturnCase {
  returnCase: InvoiceReturn;
  onUpdated?: () => void;
}

const ReturnCaseModalProvider: FC<ReturnCaseModalProviderProps> = ({
  children,
}) => {
  const [activeCase, setActiveCase] = useState<ActiveReturnCase | null>(null);
  const { openSupportTicket } = useSupportTicketModal();

  const openReturnCase = useCallback(
    (returnCase: InvoiceReturn, onUpdated?: () => void) => {
      setActiveCase({ returnCase, onUpdated });
    },
    [],
  );

  const closeReturnCase = useCallback(() => {
    setActiveCase(null);
  }, []);

  const raiseQuery = () => {
    if (!activeCase) return;

    const { returnCase, onUpdated } = activeCase;
    closeReturnCase();

    openSupportTicket({
      title: "Return and quality discrepancy query",
      description: "Ask ARB to review this return or quality discrepancy.",
      initialSubject: `Query about ${returnCase.id}`,
      initialCategory: "return",
      initialRelatedDocument: returnCase.id,
      onCreated: onUpdated,
    });
  };

  const submitCreditNote = async (
    returnCase: InvoiceReturn,
    input: CreditNoteInput,
  ) => {
    await invoicesService.submitCreditNote(returnCase.id, input);
    activeCase?.onUpdated?.();
  };

  return (
    <ReturnCaseModalContext.Provider
      value={{ openReturnCase, closeReturnCase }}
    >
      {children}

      {activeCase && (
        <ReturnCreditModal
          key={activeCase.returnCase.id}
          returnCase={activeCase.returnCase}
          onClose={closeReturnCase}
          onRaiseQuery={raiseQuery}
          onSubmitCreditNote={(input) =>
            submitCreditNote(activeCase.returnCase, input)
          }
        />
      )}
    </ReturnCaseModalContext.Provider>
  );
};

export default ReturnCaseModalProvider;
