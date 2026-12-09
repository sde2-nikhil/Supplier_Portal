import { CheckCircleIcon, CloseIcon } from "@/assets/icons/icons";
import type { ShipmentView } from "@/features/shipment/types";
import { getShipmentProgress } from "@/features/shipment/utils";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const ShipmentProgress: FC<{ view: ShipmentView; className?: string }> = ({
  view,
  className,
}) => {
  const { steps, current, failed, label } = getShipmentProgress(view);
  const count = steps.length;
  const done = Math.min(current, count);
  const fill =
    count > 1
      ? (Math.min(Math.max(done - 1, 0), count - 1) / (count - 1)) * 100
      : 0;
  const inset = 50 / count;

  return (
    <div className={cn("relative mt-6", className)}>
      <div
        aria-hidden="true"
        className="absolute top-2.5 h-px bg-border"
        style={{ left: `${inset}%`, right: `${inset}%` }}
      >
        <div
          className={cn(
            "h-full transition-[width] duration-700 ease-out",
            failed ? "bg-muted-text" : "bg-primary",
          )}
          style={{ width: `${fill}%` }}
        />
      </div>

      <ol
        aria-label={`${view.id}: ${done} of ${count} steps done`}
        className="relative grid gap-1"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {steps.map((step, index) => {
          const complete = index < done;
          const failedHere = failed && index === done;
          return (
            <li
              key={step}
              aria-current={index === done ? "step" : undefined}
              className="min-w-0 text-center"
            >
              <span
                aria-hidden="true"
                className="mx-auto flex size-5 items-center justify-center rounded-full bg-surface"
              >
                {failedHere ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-danger-surface text-danger-foreground">
                    <CloseIcon className="size-3" />
                  </span>
                ) : complete ? (
                  <CheckCircleIcon className="size-5 text-primary" />
                ) : (
                  <span className="flex size-5 items-center justify-center rounded-full border border-border text-[10px] text-secondary-text">
                    {index + 1}
                  </span>
                )}
              </span>
              <span className="mt-2 block truncate text-[10px] leading-tight text-secondary-text sm:text-xs">
                {failedHere && label ? label : step}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ShipmentProgress;
