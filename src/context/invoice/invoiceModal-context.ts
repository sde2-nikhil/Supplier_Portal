import type { InvoiceModalContextValue } from "@/context/invoice/types";
import { createContext } from "react";

export const InvoiceModalContext =
  createContext<InvoiceModalContextValue | null>(null);
