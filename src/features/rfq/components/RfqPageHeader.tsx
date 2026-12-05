import BackButton from "@/components/common/BackButton";
import DeadlineChip from "@/components/common/DeadlineChip";
import RfqStatusBadge from "@/features/rfq/components/RfqStatusBadge";
import type { RfqItem, RfqPermissions } from "@/features/rfq/types";
import { getCurrencySymbol } from "@/utils/currency.utils";
import { type FC, type ReactNode } from "react";

interface RfqPageHeaderProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  now: number;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const RfqPageHeader: FC<RfqPageHeaderProps> = ({
  rfq,
  permissions,
  now,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => {
  const showCountdown = [
    "awaiting_quote",
    "draft",
    "submitted",
    "under_review",
  ].includes(rfq.status);

  return (
    <div className="space-y-4">
      <BackButton fallback={backTo} label={backLabel} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
            {eyebrow}
          </p>
          <h1
            className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            style={{ viewTransitionName: "rfq-title" }}
          >
            {rfq.requirement}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-secondary-text">
            <span className="font-medium text-foreground">{rfq.id}</span>
            <span aria-hidden="true">·</span>
            <RfqStatusBadge status={permissions.displayStatus} />
            {showCountdown && (
              <DeadlineChip deadline={permissions.deadline} now={now} />
            )}
            <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs">
              <span className="font-semibold text-foreground">
                {getCurrencySymbol(rfq.currency)}
              </span>
              {rfq.currency}
            </span>
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
};

export default RfqPageHeader;
