import type { RecordIcon } from "@/components/record/types";
import type { SupportTicketCategory } from "@/features/support/types";

export type HelpTopicId =
  | "getting-started"
  | "catalogue"
  | "quotations"
  | "orders"
  | "shipments"
  | "invoices"
  | "returns"
  | "accounts"
  | "support"
  | "team";

export interface HelpTopic {
  id: HelpTopicId;
  label: string;
  description: string;
  icon: RecordIcon;
  supportCategory: SupportTicketCategory;
  screen?: { label: string; to: string };
}

export interface HelpArticleTip {
  tone: "info" | "warning";
  title: string;
  text: string;
}

export interface HelpArticleAction {
  label: string;
  to: string;
  brandOnly?: boolean;
}

export interface HelpArticle {
  id: string;
  topic: HelpTopicId;
  question: string;
  summary: string;
  steps: readonly string[];
  tips?: readonly HelpArticleTip[];
  keywords?: readonly string[];
  action?: HelpArticleAction;
  related?: readonly string[];
  popular?: boolean;
  faq?: boolean;
  updatedAt: string;
  votes: { yes: number; no: number };
}

export type HelpVote = "yes" | "no";

export type HelpNoReason = "unclear" | "not_answered" | "outdated" | "other";

export interface HelpFeedbackEntry {
  vote: HelpVote;
  reason?: HelpNoReason;
  comment?: string;
  at: string;
}

export type HelpFeedbackMap = Readonly<Record<string, HelpFeedbackEntry>>;

export interface HelpFeedbackValues {
  reason: HelpNoReason | "";
  comment: string;
}

export interface HelpSearchResult {
  article: HelpArticle;
  score: number;
}

export type HelpDemoAction = "fail_next" | "clear_recent" | "reset_feedback";
