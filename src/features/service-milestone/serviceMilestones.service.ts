import type {
  ServiceMilestone,
  ServiceMilestoneSubmission,
} from "@/features/service-milestone/types";
import { SERVICE_MILESTONES_MOCK } from "@/mock/serviceMilestones.mock";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";

let milestoneRecords = SERVICE_MILESTONES_MOCK.map((milestone) => ({
  ...milestone,
}));

function mockResolve(signal?: AbortSignal): Promise<ServiceMilestone[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(milestoneRecords.map((milestone) => ({ ...milestone })));
    }, 500);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export const serviceMilestonesService = {
  getServiceMilestones(signal?: AbortSignal): Promise<ServiceMilestone[]> {
    return mockResolve(signal);
  },

  async submitCompletion(
    milestoneId: string,
    submission: ServiceMilestoneSubmission,
  ): Promise<void> {
    const milestone = milestoneRecords.find((item) => item.id === milestoneId);

    if (!milestone) {
      throw new Error("Milestone not found. Refresh the page and try again.");
    }

    if (
      milestone.status !== "ready_to_submit" &&
      milestone.status !== "changes_requested"
    ) {
      throw new Error("This milestone is no longer available for submission.");
    }

    const summary = submission.completionSummary.trim();

    if (!summary || summary.length > 2000) {
      throw new Error("Enter a completion summary of up to 2,000 characters.");
    }

    if (
      !isValidIsoDate(submission.completionDate) ||
      submission.completionDate > getTodayIsoDate()
    ) {
      throw new Error(
        "Enter a valid completion date that is not in the future.",
      );
    }

    if (!submission.evidenceFileName.trim()) {
      throw new Error("Attach a completion evidence file.");
    }

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 350);
    });

    milestoneRecords = milestoneRecords.map((item) =>
      item.id === milestoneId
        ? {
            ...item,
            status: "under_review",
            completionSummary: summary,
            completionDate: submission.completionDate,
            evidenceFileName: submission.evidenceFileName,
            submissionNotes: undefined,
          }
        : item,
    );
  },
};
