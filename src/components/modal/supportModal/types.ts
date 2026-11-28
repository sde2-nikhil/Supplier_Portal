import type {
  CreateSupportTicketInput,
  SupportTicket,
  SupportTicketCategory,
} from "@/features/support/types";

export interface RaiseSupportTicketModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateSupportTicketInput) => Promise<void>;
  eyebrow?: string;
  title?: string;
  description?: string;
  initialSubject?: string;
  initialCategory?: SupportTicketCategory;
  initialRelatedDocument?: string;
}

export interface SupportConversationModalProps {
  ticket: SupportTicket;
  onClose: () => void;
  onSubmit: (message: string) => Promise<void>;
}
