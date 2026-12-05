import type { CurrencyCode } from "@/types/currency.utils.types";
import type { UploadedFile } from "@/types/upload.types";

export type RfqStatus =
  | "awaiting_quote"
  | "draft"
  | "submitted"
  | "under_review"
  | "negotiation"
  | "awarded"
  | "not_awarded"
  | "withdrawn";

export type RfqDisplayStatus = RfqStatus | "expired";

export type RfqFilter = "all" | RfqDisplayStatus;

export type RfqPaymentTerms =
  "advance_50" | "before_dispatch" | "net_30" | "net_60";
export type RfqDeliveryTerms = "ex_works" | "for_destination" | "cif";
export type RfqTaxRate = "0" | "5" | "12" | "18" | "28";

export interface RfqQuoteValues {
  unitRate: string;
  freight: string;
  taxRate: RfqTaxRate;
  leadTimeDays: string;
  validUntil: string;
  paymentTerms: RfqPaymentTerms;
  deliveryTerms: RfqDeliveryTerms;
  notes: string;
  attachments: UploadedFile[];
}

export interface RfqQuoteTotals {
  subtotal: number;
  freight: number;
  tax: number;
  total: number;
}

export interface RfqQuoteRevision {
  revision: number;
  submittedAt: string;
  quote: RfqQuoteValues;
  totals: RfqQuoteTotals;
  reason?: string;
}

export interface RfqCounterOffer {
  targetUnitRate: number;
  message: string;
  respondBy: string;
  sentAt: string;
  response?: "accepted" | "declined";
  respondedAt?: string;
}

export type RfqActivityActor = "buyer" | "supplier" | "system";

export interface RfqActivity {
  id: string;
  at: string;
  actor: RfqActivityActor;
  title: string;
  description?: string;
}

export interface RfqItem {
  id: string;
  requirement: string;
  productName?: string;
  category?: string;
  specifications?: string;
  deliveryDestination?: string;
  quantity: number;
  unit: string;
  currency: CurrencyCode;
  /** Quotation deadline (YYYY-MM-DD). Closes at 6:00 PM IST. */
  quoteBy: string;
  requiredBy?: string;
  buyer: string;
  createdAt: string;
  status: RfqStatus;
  buyerAttachments: UploadedFile[];
  /** Working copy (draft or last submitted values). */
  quote?: RfqQuoteValues;
  revisions: RfqQuoteRevision[];
  counterOffer?: RfqCounterOffer;
  decision?: { at: string; note?: string; purchaseOrderId?: string };
  withdrawnReason?: string;
  activity: RfqActivity[];
}

export interface CreateRfqValues {
  requirement: string;
  productName: string;
  category: string;
  specifications: string;
  quantity: string;
  unit: string;
  currency: CurrencyCode;
  quoteBy: string;
  requiredBy: string;
  deliveryDestination: string;
  buyer: string;
  attachments: UploadedFile[];
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export interface RfqPermissions {
  displayStatus: RfqDisplayStatus;
  deadline: Date | null;
  deadlinePassed: boolean;
  canQuote: boolean;
  canRevise: boolean;
  canWithdraw: boolean;
  canDiscardDraft: boolean;
  canRespondToCounter: boolean;
  counterExpired: boolean;
  quoteValidityLapsed: boolean;
  hasQuote: boolean;
  /** Human reason shown when the main action is unavailable. */
  lockedReason?: string;
}

export type RfqBadgeTone =
  "neutral" | "attention" | "warning" | "info" | "success" | "danger" | "amber";

export interface RfqRow {
  rfq: RfqItem;
  permissions: RfqPermissions;
}

export type DemoBuyerAction =
  "review" | "counter" | "award" | "reject" | "expire";

export type Dialog = "withdraw" | "discard" | "accept" | "decline" | null;
export type BusyKey = Exclude<Dialog, null> | DemoBuyerAction | null;

export interface DetailsLocationState {
  notice?: string;
}
