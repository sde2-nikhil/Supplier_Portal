export type HelpScope = "app" | "public";

export interface ReconciliationPreset {
  txn?: string;
  company?: string;
  from?: string;
  to?: string;
}

export interface SupportTicketPreset {
  category?: string;
  ref?: string;
  subject?: string;
  message?: string;
  from?: string;
}
