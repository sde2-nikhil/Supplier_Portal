import type { RfqItem } from "@/features/rfq/types";

export interface RfqQuotationModalProps {
  rfq: RfqItem;
  onClose: () => void;
  onUpdated: () => void;
}

export type BusyAction = "draft" | "submit" | null;
