import type { CreditNoteInput, InvoiceReturn } from "@/features/invoice/types";

export interface ReturnCreditModalProps {
  returnCase: InvoiceReturn;
  onClose: () => void;
  onRaiseQuery: () => void;
  onSubmitCreditNote: (input: CreditNoteInput) => Promise<void>;
}
