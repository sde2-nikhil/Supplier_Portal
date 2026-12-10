import type { RecordActivityEntry } from "@/components/record/types";
import type { UploadedFile } from "@/types/upload.types";

export type SupportTicketStatus =
  "open" | "awaiting_reply" | "resolved" | "closed";

export type SupportTicketFilter = "all" | SupportTicketStatus;

export type SupportTicketCategory =
  | "onboarding"
  | "catalogue"
  | "quotation"
  | "order"
  | "shipment"
  | "invoice"
  | "return"
  | "payment"
  | "account_statement"
  | "portal_issue";

export type SupportTicketPriority = "normal" | "high" | "urgent";
export type SupportActor = "supplier" | "support" | "system";
export type SupportMessageKind =
  "message" | "request" | "update" | "resolution" | "reopen" | "escalation";
export type SupportCloseReason = "confirmed" | "auto_closed" | "withdrawn";
export type SupportRating = "helpful" | "okay" | "not_helpful";
export type SupportActionKey = "reopen" | "escalate";
export type SupportDemoAction =
  "request_info" | "post_update" | "resolve" | "breach_target" | "auto_close";
export type SupportBusyKey =
  SupportDemoAction | "reply" | "confirm" | "withdraw" | "feedback" | null;

export interface SupportMessage {
  id: string;
  at: string;
  from: "supplier" | "support";
  author: string;
  kind: SupportMessageKind;
  text: string;
  documents: UploadedFile[];
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  relatedDocument: string | null;
  relatedPath: string | null;
  status: SupportTicketStatus;
  assignedTeam: string;
  createdAt: string;
  lastUpdated: string;
  responseDueAt: string | null;
  resolvedAt: string | null;
  autoCloseAt: string | null;
  closedAt: string | null;
  closeReason: SupportCloseReason | null;
  reopenCount: number;
  escalation: { at: string; reason: string } | null;
  feedback: { at: string; rating: SupportRating; comment: string } | null;
  messages: SupportMessage[];
  activity: RecordActivityEntry[];
  revision: number;
}

export interface CreateSupportTicketValues {
  subject: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  relatedDocument: string;
  message: string;
  documents: UploadedFile[];
}

export interface SupportReplyValues {
  message: string;
  documents: UploadedFile[];
}

export interface SupportReopenValues {
  reason: string;
  documents: UploadedFile[];
}

export interface SupportEscalateValues {
  reason: string;
}

export interface SupportFeedbackValues {
  rating: SupportRating | "";
  comment: string;
}

export interface SupportPermissions {
  canReply: boolean;
  canWithdraw: boolean;
  canConfirm: boolean;
  canReopen: boolean;
  canEscalate: boolean;
  canGiveFeedback: boolean;
  responseOverdue: boolean;
  needsAction: boolean;
  reopenUntil: string | null;
  reopensLeft: number;
}

export type SupportAvailability =
  { allowed: true } | { allowed: false; reason: string };

export interface SupportActionFormProps {
  record: SupportTicket;
  permissions: SupportPermissions;
  onDone: (notice: string) => void;
  onCancel: () => void;
  onReload: () => void;
}

export interface SupportTicketPreset {
  category?: string;
  ref?: string;
  subject?: string;
  from?: string;
}
