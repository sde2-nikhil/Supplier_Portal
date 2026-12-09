import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type {
  ShipmentLogistics,
  TransportMode,
} from "@/features/shipment/types";
import type { CurrencyCode } from "@/types/currency.utils.types";
import type { UploadedFile } from "@/types/upload.types";

export type PoStatus =
  | "awaiting_acceptance"
  | "change_requested"
  | "declined"
  | "cancelled"
  | "in_progress"
  | "partially_received"
  | "received"
  | "invoice_pending"
  | "invoiced"
  | "payment_scheduled"
  | "completed";

export type PoDisplayStatus = PoStatus | "expired";

export type PoFilter =
  "all" | "to_acknowledge" | "fulfilment" | "settlement" | "closed";

export type PoActor = "buyer" | "supplier" | "system";

export type PoChangeField = "deliveryDate" | "quantity" | "price" | "other";

export type PoActionKey =
  "accept" | "decline" | "change" | "shipment" | "invoice";

export type PoDeclineCategory =
  "capacity" | "price" | "lead_time" | "specification" | "other";

export type PoRejectionResolution = "replacement" | "credit_note";

export type PoDemoAction =
  | "cancel"
  | "expire"
  | "approve_change"
  | "reject_change"
  | "deliver"
  | "qc_pass"
  | "qc_partial"
  | "invoice_expire"
  | "invoice_extend"
  | "invoice_approve"
  | "invoice_reject"
  | "pay"
  | "payment_overdue";

export interface PoActivity {
  id: string;
  at: string;
  actor: PoActor;
  title: string;
  description?: string;
}

export interface PoChangeRequest {
  id: string;
  field: PoChangeField;
  currentValue: string;
  proposedValue: string;
  reason: string;
  requestedAt: string;
  stage: "pre_acceptance" | "fulfilment";
  response?: {
    outcome: "approved" | "rejected" | "withdrawn";
    note?: string;
    at: string;
  };
}

export interface PoAcceptance {
  promisedDispatchDate: string;
  expectedArrivalDate: string;
  note?: string;
  documents: UploadedFile[];
  at: string;
}

export interface PoShipment {
  id: string;
  quantity: number;
  plannedDispatchDate: string;
  expectedArrivalDate: string;
  transportMode: TransportMode;
  carrier: string;
  trackingReference: string;
  packageCount: number;
  note?: string;
  documents: UploadedFile[];
  status: "in_transit" | "delivered" | "cancelled";
  createdAt: string;
  deliveredAt?: string;
  replacement?: boolean;
  logistics?: ShipmentLogistics;
}

export interface PoInspection {
  grnNumber: string;
  acceptedQuantity: number;
  rejectedQuantity: number;
  note?: string;
  at: string;
  resolution?: PoRejectionResolution;
  resolvedAt?: string;
}

export interface PoInvoice {
  number: string;
  date: string;
  amount: number;
  documents: UploadedFile[];
  submittedAt: string;
  status: "submitted" | "approved" | "rejected" | "withdrawn";
  rejectionReason?: string;
  note?: string;
  withdrawnAt?: string;
}

export interface PoPayment {
  amount: number;
  dueDate: string;
  reference?: string;
  paidAt?: string;
  remindedAt?: string;
}

export interface PoFeedback {
  rating: number;
  comment?: string;
  at: string;
}

export interface PurchaseOrderItem extends PurchaseOrderRow {
  status: PoStatus;
  currency: CurrencyCode;
  buyer: string;
  deliveryDestination: string;
  paymentTerms: string;
  paymentTermDays: number;
  unitPrice: number;
  taxRate: number;
  issuedAt: string;
  respondBy: string;
  revision: number;
  rfqId?: string;
  buyerNotes?: string;
  dispatchAllocated: number;
  received: number;
  replacedQuantity: number;
  documents: UploadedFile[];
  acceptance?: PoAcceptance;
  declineReason?: string;
  cancelReason?: string;
  changeRequests: PoChangeRequest[];
  shipments: PoShipment[];
  inspection?: PoInspection;
  invoiceBy?: string;
  invoice?: PoInvoice;
  rejectedInvoiceNumbers: string[];
  payment?: PoPayment;
  feedback?: PoFeedback;
  activity: PoActivity[];
}

export interface PoQuantities {
  ordered: number;
  inTransit: number;
  delivered: number;
  goodReceived: number;
  remaining: number;
}

export interface PoPermissions {
  displayStatus: PoDisplayStatus;
  quantities: PoQuantities;
  respondDeadline: Date | null;
  respondDeadlinePassed: boolean;
  deliveryDeadline: Date | null;
  shipWindowEnd: Date | null;
  deliveryOverdue: boolean;
  shipWindowClosed: boolean;
  invoiceDeadline: Date | null;
  invoiceDeadlinePassed: boolean;
  paymentOverdue: boolean;
  pendingChange?: PoChangeRequest;
  changeFields: readonly PoChangeField[];
  canAccept: boolean;
  canDecline: boolean;
  canRequestChange: boolean;
  canWithdrawChange: boolean;
  canCreateShipment: boolean;
  needsRejectionDecision: boolean;
  canSubmitInvoice: boolean;
  canSendReminder: boolean;
  canRate: boolean;
  billableQuantity: number;
  billableAmount: number;
  lockedReason?: string;
}

export interface PoRow {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export interface PoAcceptanceValues {
  promisedDispatchDate: string;
  expectedArrivalDate: string;
  note: string;
  documents: UploadedFile[];
  acceptedTerms: boolean;
}

export interface PoDeclineValues {
  category: PoDeclineCategory;
  reason: string;
}

export interface PoChangeValues {
  field: PoChangeField;
  proposedValue: string;
  reason: string;
}

export interface PoShipmentValues {
  quantity: string;
  plannedDispatchDate: string;
  expectedArrivalDate: string;
  transportMode: TransportMode;
  carrier: string;
  trackingReference: string;
  packageCount: string;
  note: string;
  documents: UploadedFile[];
}

export interface PoInvoiceValues {
  number: string;
  date: string;
  amount: string;
  documents: UploadedFile[];
  note?: string;
}

export interface PoFeedbackValues {
  rating: number;
  comment: string;
}

export interface CreatePoValues {
  product: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  currency: CurrencyCode;
  taxRate: string;
  buyer: string;
  deliveryDestination: string;
  paymentTermDays: string;
  respondBy: string;
  deliveryDate: string;
  buyerNotes: string;
  documents: UploadedFile[];
}

export interface PoFromRfqInput {
  rfqId: string;
  product: string;
  quantity: number;
  unit: string;
  currency: CurrencyCode;
  unitPrice: number;
  taxRate: number;
  buyer: string;
  deliveryDestination: string;
  deliveryDate: string;
  paymentTerms: string;
  paymentTermDays: number;
  documents: UploadedFile[];
}

export type PoDialog =
  "withdraw_change" | "replacement" | "credit_note" | "reminder" | null;

export type PoBusyKey = Exclude<PoDialog, null> | "rate" | PoDemoAction | null;

export interface PoActionFormProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  /** Called after a successful submit, with the notice for the next page. */
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}
