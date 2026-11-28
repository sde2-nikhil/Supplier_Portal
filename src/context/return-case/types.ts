import type { InvoiceReturn } from "@/features/invoice/types";
import type { ReactNode } from "react";

export interface ReturnCaseModalContextValue {
  openReturnCase: (returnCase: InvoiceReturn, onUpdated?: () => void) => void;
  closeReturnCase: () => void;
}

export interface ReturnCaseModalProviderProps {
  children: ReactNode;
}
