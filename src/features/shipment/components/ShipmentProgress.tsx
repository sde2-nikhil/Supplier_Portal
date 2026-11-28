import { CheckCircleIcon } from "@/components/ui/icons";

const STEPS = ["Draft", "Submitted", "Dispatched", "In transit", "Received"];

interface ShipmentProgressProps {
  id: string;
  completedSteps: number;
}

const ShipmentProgress = ({ id, completedSteps }: ShipmentProgressProps) => {
  const completed = Number.isFinite(completedSteps)
    ? Math.max(0, Math.min(STEPS.length, Math.floor(completedSteps)))
    : 0;

  const progressPercent =
    completed <= 1 ? 0 : ((completed - 1) / (STEPS.length - 1)) * 100;

  return (
    <div
      id={id}
      tabIndex={-1}
      className="relative mt-6 scroll-mt-24 outline-none"
    >
      <div
        aria-hidden="true"
        className="absolute left-[10%] right-[10%] top-2.5 h-px bg-border"
      >
        <div
          className="h-full bg-primary transition-[width]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol
        aria-label={`${completed} of ${STEPS.length} shipment steps completed`}
        className="relative grid grid-cols-5 gap-1"
      >
        {STEPS.map((step, index) => {
          const isComplete = index < completed;

          return (
            <li
              key={step}
              aria-current={
                index === completed && completed < STEPS.length
                  ? "step"
                  : undefined
              }
              className="min-w-0 text-center"
            >
              <span
                aria-hidden="true"
                className="mx-auto flex size-5 items-center justify-center rounded-full bg-surface"
              >
                {isComplete ? (
                  <CheckCircleIcon className="size-5 text-primary" />
                ) : (
                  <span className="flex size-5 items-center justify-center rounded-full border border-border text-[10px] text-secondary-text">
                    {index + 1}
                  </span>
                )}
              </span>
              <span className="mt-2 block text-[10px] leading-tight text-secondary-text sm:text-xs">
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ShipmentProgress;
