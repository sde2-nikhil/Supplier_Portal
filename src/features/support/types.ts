export type SupportTicketStatus = "awaiting_reply" | "open" | "resolved";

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

export type SupportTicketFilter = "all" | SupportTicketStatus;

export interface SupportTicket {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  relatedDocument: string | null;
  lastUpdated: string | null;
  status: SupportTicketStatus;
  message?: string;
  attachmentName?: string;
  conversation?: SupportConversationMessage[];
}

export type SupportMessageAuthor = "ARB Finance" | "ARB Catalogue" | "You";

export interface CreateSupportTicketInput {
  subject: string;
  category: SupportTicketCategory;
  relatedDocument: string;
  message: string;
  attachment: File | null;
}

export interface SupportConversationMessage {
  id: string;
  author: SupportMessageAuthor;
  message: string;
}
