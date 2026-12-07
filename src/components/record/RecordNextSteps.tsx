import RecordSectionCard from "@/components/record/RecordSectionCard";
import { type FC } from "react";

interface RecordNextStepsProps {
  steps: readonly string[];
  title?: string;
  delay?: number;
}

const RecordNextSteps: FC<RecordNextStepsProps> = ({
  steps,
  title = "What happens next",
  delay,
}) => {
  if (steps.length === 0) return null;

  return (
    <RecordSectionCard title={title} delay={delay}>
      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-semibold text-foreground">
              {index + 1}
            </span>
            <span className="pt-0.5 text-secondary-text">{step}</span>
          </li>
        ))}
      </ol>
    </RecordSectionCard>
  );
};

export default RecordNextSteps;
