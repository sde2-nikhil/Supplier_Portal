import type {
  SupportTicket,
  SupportTicketCategory,
} from "@/features/support/types";

export interface SupportConversationModalOptions {
  ticket: SupportTicket;
  onUpdated?: () => void;
}

export interface SupportTicketModalOptions {
  eyebrow?: string;
  title?: string;
  description?: string;
  initialSubject?: string;
  initialCategory?: SupportTicketCategory;
  initialRelatedDocument?: string;
  onCreated?: () => void;
}

export interface SupportTicketModalContextValue {
  openSupportTicket: (options?: SupportTicketModalOptions) => void;
  openSupportConversation: (
    ticket: SupportTicket,
    onUpdated?: () => void,
  ) => void;
  closeSupportTicket: () => void;
}
