import DownloadButton from "@/components/common/DownloadButton";
import { ArrowDownIcon, ArrowUpIcon } from "@/components/ui/icons";
import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type { RfqItem } from "@/features/rfq/types";
import { downloadQuotation } from "@/features/rfq/utils";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

const RfqRevisionHistory: FC<{ rfq: RfqItem; delay?: number }> = ({
  rfq,
  delay,
}) => {
  if (rfq.revisions.length < 2) return null;
  const revisions = [...rfq.revisions].reverse();

  return (
    <RfqSectionCard
      title="Revision history"
      description={`${rfq.revisions.length} revisions sent`}
      delay={delay}
    >
      <ul className="divide-y divide-border">
        {revisions.map((revision, index) => {
          const previous = revisions[index + 1];
          const delta = previous
            ? revision.totals.total - previous.totals.total
            : 0;

          return (
            <li
              key={revision.revision}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  index === 0 ? "inverted" : "bg-hover text-secondary-text",
                )}
              >
                R{revision.revision}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium tabular-nums text-foreground">
                  {formatCurrency(revision.totals.total, rfq.currency)}
                  {delta !== 0 && (
                    <span
                      className={cn(
                        "ml-2 inline-flex items-center gap-0.5 text-xs",
                        delta < 0 ? "text-success-foreground" : "text-danger",
                      )}
                    >
                      {delta < 0 ? (
                        <ArrowDownIcon className="size-3" />
                      ) : (
                        <ArrowUpIcon className="size-3" />
                      )}
                      {formatCurrency(Math.abs(delta), rfq.currency)}
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-secondary-text">
                  {formatIstDateTime(revision.submittedAt)}
                  {revision.reason ? ` · ${revision.reason}` : ""}
                  {index === 0 ? " · Current" : ""}
                </p>
              </div>
              <DownloadButton
                iconOnly
                label={`Download revision ${revision.revision}`}
                onDownload={() => downloadQuotation(rfq, revision)}
              />
            </li>
          );
        })}
      </ul>
    </RfqSectionCard>
  );
};

export default RfqRevisionHistory;
