export type MilestoneStatus =
  "ready_to_submit" | "under_review" | "accepted" | "changes_requested";

export type ServiceMilestoneFilter = "all" | MilestoneStatus;

export interface ServiceMilestone {
  id: string;
  title: string;
  purchaseOrderId: string;
  dueDate: string | null;
  value: number | null;
  currency: string;
  status: MilestoneStatus;
  acceptanceOwner?: string;
  reviewNote?: string;
  completionSummary?: string;
  completionDate?: string;
  evidenceFileName?: string;
  submissionNotes?: string;
}

export interface ServiceMilestoneSubmission {
  completionSummary: string;
  completionDate: string;
  evidenceFileName: string;
}
