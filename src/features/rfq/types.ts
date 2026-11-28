export type RfqStatus = "awaiting_quote" | "draft" | "submitted";

export type RfqPaymentTerms = "advance_50" | "before_dispatch" | "net_30";

export interface RfqQuoteValues {
  unitRate: string;
  leadTimeDays: string;
  validUntil: string;
  paymentTerms: RfqPaymentTerms;
  notes: string;
}

export interface RfqItem {
  id: string;
  requirement: string;
  productName?: string;
  deliveryDestination?: string;
  quantity: number;
  unit: string;
  quoteBy: string;
  buyer: string;
  status: RfqStatus;
  quote?: RfqQuoteValues;
  revision?: number;
}

export type RfqFilter = "all" | RfqStatus;
