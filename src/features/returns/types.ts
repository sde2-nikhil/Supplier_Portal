import type { PurchaseOrderItem } from "@/features/purchase-order/types";
import type { TransportMode } from "@/features/shipment/types";
import type { CurrencyCode } from "@/types/currency.utils.types";
import type { UploadedFile } from "@/types/upload.types";

export type ReturnStatus =
  | "awaiting_response"
  | "disputed"
  | "replacement_pending"
  | "replacement_in_transit"
  | "under_review"
  | "correction_required"
  | "reopened"
  | "resolved"
  | "withdrawn";

export type ReturnFilter =
  "all" | "action_needed" | "with_buyer" | "resolved" | "withdrawn";

export type ReturnReason =
  "quality" | "damaged" | "short_shipment" | "wrong_item" | "excess" | "other";

export type ReturnResolution = "credit_note" | "replacement";

export type GoodsDisposition = "collect" | "ship_back" | "scrap";

export type ReturnActor =
  "buyer" | "supplier" | "finance" | "quality" | "system";

export type ReturnOutcome =
  "credit_posted" | "replaced" | "debit_note" | "claim_withdrawn" | "cancelled";

export type ReturnActionKey =
  "respond" | "dispute" | "credit-note" | "replacement" | "capa" | "reopen";

export type ReturnDemoAction =
  | "expire_response"
  | "auto_debit"
  | "uphold_claim"
  | "withdraw_claim"
  | "approve_credit"
  | "reject_credit"
  | "receive_replacement"
  | "accept_capa"
  | "rework_capa"
  | "accept_reopen"
  | "decline_reopen";

export interface ReturnActivity {
  id: string;
  at: string;
  actor: ReturnActor;
  title: string;
  description?: string;
}

export interface ReturnResponse {
  resolution: ReturnResolution;
  disposition?: GoodsDisposition;
  note?: string;
  at: string;
}

export interface ReturnCreditNote {
  number: string;
  date: string;
  amount: number;
  documents: UploadedFile[];
  note?: string;
  submittedAt: string;
  status: "submitted" | "approved" | "rejected";
  rejectionReason?: string;
  reviewedAt?: string;
}

export interface ReturnDispute {
  reason: string;
  documents: UploadedFile[];
  at: string;
  outcome?: "upheld" | "withdrawn";
  buyerNote?: string;
  decidedAt?: string;
}

export interface ReturnReplacement {
  quantity: number;
  transportMode: TransportMode;
  carrier: string;
  trackingReference: string;
  dispatchDate: string;
  expectedArrivalDate: string;
  note?: string;
  dispatchedAt: string;
  receivedAt?: string;
}

export interface ReturnSettlement {
  outcome: ReturnOutcome;
  at: string;
  amount?: number;
  reference?: string;
  note?: string;
}

export interface ReturnCapa {
  dueDate: string;
  submission?: {
    rootCause: string;
    correctiveAction: string;
    preventiveAction: string;
    effectiveFrom: string;
    documents: UploadedFile[];
    at: string;
  };
  review?: {
    outcome: "accepted" | "rework";
    note?: string;
    at: string;
  };
}

export interface ReturnReopen {
  reason: string;
  documents: UploadedFile[];
  at: string;
  outcome?: "accepted" | "declined";
  buyerNote?: string;
  decidedAt?: string;
}

export interface ReturnCase {
  id: string;
  purchaseOrderId: string;
  product: string;
  unit: string;
  currency: CurrencyCode;
  unitPrice: number;
  taxRate: number;
  buyer: string;
  grnNumber?: string;

  reason: ReturnReason;
  quantity: number;
  description: string;
  evidence: UploadedFile[];
  raisedBy: "buyer" | "supplier";
  raisedAt: string;
  respondBy: string;

  status: ReturnStatus;
  response?: ReturnResponse;
  dispute?: ReturnDispute;
  creditNote?: ReturnCreditNote;
  rejectedCreditNoteNumbers: string[];
  replacement?: ReturnReplacement;
  settlement?: ReturnSettlement;
  capa?: ReturnCapa;
  reopen?: ReturnReopen;
  cancelReason?: string;

  activity: ReturnActivity[];
  revision: number;
}

export interface ReturnPermissions {
  claimValue: number;
  responseOverdue: boolean;
  canRespond: boolean;
  canDispute: boolean;
  canSubmitCreditNote: boolean;
  canShipReplacement: boolean;
  canSubmitCapa: boolean;
  canReopen: boolean;
  canCancel: boolean;
  capaOpen: boolean;
  capaOverdue: boolean;
  reopenUntil: string | null;
  needsAction: boolean;
  lockedReason?: string;
}

export interface CreditNoteValues {
  number: string;
  date: string;
  amount: string;
  documents: UploadedFile[];
  note: string;
}

export interface RespondValues extends CreditNoteValues {
  resolution: ReturnResolution;
  disposition: GoodsDisposition;
}

export interface DisputeValues {
  reason: string;
  documents: UploadedFile[];
}

export interface ReplacementValues {
  transportMode: TransportMode;
  carrier: string;
  trackingReference: string;
  dispatchDate: string;
  expectedArrivalDate: string;
  note: string;
}

export interface CapaValues {
  rootCause: string;
  correctiveAction: string;
  preventiveAction: string;
  effectiveFrom: string;
  documents: UploadedFile[];
}

export interface ReopenValues {
  reason: string;
  documents: UploadedFile[];
}

export interface CreateReturnValues {
  purchaseOrderId: string;
  raisedBy: "buyer" | "supplier";
  reason: ReturnReason;
  quantity: string;
  description: string;
  evidence: UploadedFile[];
}

export interface ReturnOrderOption {
  po: PurchaseOrderItem;
  received: number;
  claimed: number;
  returnable: number;
}

export interface ReturnActionFormProps {
  record: ReturnCase;
  permissions: ReturnPermissions;
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export type ReturnBusyKey = "cancel" | ReturnDemoAction | null;
