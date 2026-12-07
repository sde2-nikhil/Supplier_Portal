import RecordProgress from "@/components/record/RecordProgress";
import type { RfqDisplayStatus } from "@/features/rfq/types";
import { type FC } from "react";

const STEPS = ["Received", "Quoted", "Evaluation", "Decision"] as const;

const getProgress = (
  status: RfqDisplayStatus,
): { step: number; failed: boolean; label?: string } => {
  switch (status) {
    case "awaiting_quote":
    case "draft":
      return { step: 0, failed: false };
    case "expired":
      return { step: 1, failed: true, label: "Missed" };
    case "submitted":
      return { step: 1, failed: false };
    case "withdrawn":
      return { step: 2, failed: true, label: "Withdrawn" };
    case "under_review":
    case "negotiation":
      return { step: 2, failed: false };
    case "awarded":
      return { step: 4, failed: false };
    case "not_awarded":
      return { step: 3, failed: true, label: "Not awarded" };
  }
};

const RfqProgress: FC<{ status: RfqDisplayStatus }> = ({ status }) => {
  const { step, failed, label } = getProgress(status);

  return (
    <RecordProgress
      steps={STEPS}
      current={step}
      failed={failed}
      failedLabel={label}
      ariaLabel="RFQ progress"
    />
  );
};

export default RfqProgress;
