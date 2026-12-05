import { ClockIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import {
  formatIstDateTime,
  formatTimeRemaining,
  getDeadlineUrgency,
  type DeadlineUrgency,
} from "@/utils/deadline.utils";
import { type FC } from "react";

const TONES: Record<DeadlineUrgency, string> = {
  closed: "border-border bg-hover text-secondary-text",
  critical: "border-danger-border bg-danger-surface text-danger-foreground",
  soon: "border-warning-border bg-warning-surface text-warning-muted",
  normal: "border-border bg-surface text-secondary-text",
};

interface DeadlineChipProps {
  deadline: Date | null;
  now: number;
  compact?: boolean;
  className?: string;
}

const DeadlineChip: FC<DeadlineChipProps> = ({
  deadline,
  now,
  compact = false,
  className,
}) => {
  const urgency = getDeadlineUrgency(deadline, now);

  return (
    <span
      title={formatIstDateTime(deadline)}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums",
        TONES[urgency],
        urgency === "critical" && "motion-safe:animate-pulse",
        className,
      )}
    >
      <ClockIcon aria-hidden="true" className="size-3.5" />
      {compact && urgency === "closed"
        ? "Closed"
        : formatTimeRemaining(deadline, now)}
    </span>
  );
};

export default DeadlineChip;
