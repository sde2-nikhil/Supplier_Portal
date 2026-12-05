import { CheckMarkIcon, CloseIcon } from "@/components/ui/icons";
import type { RfqDisplayStatus } from "@/features/rfq/types";
import { cn } from "@/utils/cn";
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
  const fill = Math.min(step, STEPS.length - 1) / (STEPS.length - 1);

  return (
    <ol aria-label="RFQ progress" className="relative grid grid-cols-4">
      <span
        aria-hidden="true"
        className="absolute top-3.5 right-[12.5%] left-[12.5%] h-0.5 rounded bg-border"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-3.5 left-[12.5%] h-0.5 rounded transition-[width] duration-700 ease-out",
          failed ? "bg-muted-text" : "bg-success-border",
        )}
        style={{ width: `${fill * 75}%` }}
      />
      {STEPS.map((name, index) => {
        const done = index < step;
        const current =
          index === step ||
          (step === STEPS.length && index === STEPS.length - 1);
        const failedHere = failed && index === step;

        return (
          <li
            key={name}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 bg-surface text-xs font-semibold transition-colors duration-500",
                done &&
                  "border-success-border bg-success-surface text-success-foreground",
                current &&
                  !failedHere &&
                  !done &&
                  "border-primary text-foreground ring-4 ring-primary/10",
                failedHere &&
                  "border-danger-border bg-danger-surface text-danger-foreground",
                !done &&
                  !current &&
                  !failedHere &&
                  "border-border text-secondary-text",
              )}
            >
              {done ? (
                <CheckMarkIcon className="size-3.5" />
              ) : failedHere ? (
                <CloseIcon className="size-3.5" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={cn(
                "text-xs",
                current || done || failedHere
                  ? "font-medium text-foreground"
                  : "text-secondary-text",
              )}
            >
              {failedHere && label ? label : name}
              {current && <span className="sr-only"> (current step)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default RfqProgress;
