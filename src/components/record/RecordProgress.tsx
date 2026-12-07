import { CheckMarkIcon, CloseIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

export interface RecordProgressProps {
  steps: readonly string[];
  current: number;
  failed?: boolean;
  failedLabel?: string;
  ariaLabel: string;
  className?: string;
}

const RecordProgress: FC<RecordProgressProps> = ({
  steps,
  current,
  failed = false,
  failedLabel,
  ariaLabel,
  className,
}) => {
  const count = steps.length;
  const inset = 50 / count;
  const fill = Math.min(Math.max(current, 0), count - 1) / (count - 1);
  const allDone = current >= count;

  return (
    <div
      className={cn(
        "animate-fade-up overflow-x-auto rounded-2xl border border-border bg-surface px-4 py-5 sm:px-6",
        className,
      )}
    >
      <ol
        aria-label={ariaLabel}
        className={cn("relative grid", count > 4 && "min-w-120")}
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute top-3.5 h-0.5 rounded bg-border"
          style={{ left: `${inset}%`, right: `${inset}%` }}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-3.5 h-0.5 rounded transition-[width] duration-700 ease-out",
            failed ? "bg-muted-text" : "bg-success-border",
          )}
          style={{ left: `${inset}%`, width: `${fill * (100 - 2 * inset)}%` }}
        />
        {steps.map((name, index) => {
          const done = index < current;
          const isCurrent =
            index === current || (allDone && index === count - 1);
          const failedHere = failed && index === current;

          return (
            <li
              key={name}
              className="relative flex flex-col items-center gap-2 px-1 text-center"
            >
              <span
                className={cn(
                  "relative z-10 flex size-7 items-center justify-center rounded-full border-2 bg-surface text-xs font-semibold transition-colors duration-500",
                  done &&
                    "border-success-border bg-success-surface text-success-foreground",
                  isCurrent &&
                    !failedHere &&
                    !done &&
                    "border-primary text-foreground ring-4 ring-primary/10",
                  failedHere &&
                    "border-danger-border bg-danger-surface text-danger-foreground",
                  !done &&
                    !isCurrent &&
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
                  isCurrent || done || failedHere
                    ? "font-medium text-foreground"
                    : "text-secondary-text",
                )}
              >
                {failedHere && failedLabel ? failedLabel : name}
                {isCurrent && <span className="sr-only"> (current step)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default RecordProgress;
