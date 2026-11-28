import type { RfqItem } from "@/features/rfq/types";
import type { ReactNode } from "react";

export interface RfqModalContextValue {
  openRfq: (rfq: RfqItem, onUpdated?: () => void) => void;
}

export interface RfqModalProviderProps {
  children: ReactNode;
}
