import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { RecordTone } from "@/components/record/types";
import Badge from "@/components/ui/Badge";
import TextLink from "@/components/ui/TextLink";
import type {
  ReconItem,
  Reconciliation,
} from "@/features/account-statement/types";
import {
  formatSigned,
  itemKindLabel,
} from "@/features/account-statement/utils";
import { round2 } from "@/features/purchase-order/utils";
import { getAccountTransactionPath } from "@/utils/routes";
import { type FC } from "react";

const DECISIONS: Record<
  NonNullable<ReconItem["decision"]>["outcome"],
  { label: string; tone: RecordTone }
> = {
  accepted: { label: "Accepted", tone: "success" },
  partial: { label: "Partly accepted", tone: "info" },
  rejected: { label: "Not accepted", tone: "danger" },
};

interface ReconItemsCardProps {
  record: Reconciliation;
  delay?: number;
}

const ReconItemsCard: FC<ReconItemsCardProps> = ({ record, delay }) => {
  if (record.kind === "confirmation") return null;

  const decided = record.items.some((item) => item.decision);
  const claimed = round2(
    record.items.reduce((sum, item) => sum + item.amount, 0),
  );
  const agreed = round2(
    record.items.reduce((sum, item) => sum + (item.decision?.amount ?? 0), 0),
  );

  return (
    <RecordSectionCard
      title="What you reported"
      description={
        decided
          ? "ARB's decision on each line."
          : "ARB finance is checking each line against its ledger."
      }
      delay={delay}
      bodyClassName="p-0"
    >
      <ul className="divide-y divide-border">
        {record.items.map((item, index) => {
          const decision = item.decision
            ? DECISIONS[item.decision.outcome]
            : null;
          return (
            <li
              key={item.id}
              className="animate-fade-up px-5 py-4"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {itemKindLabel(item.kind)}
                  </p>
                  <p className="mt-0.5 text-xs text-secondary-text">
                    {item.transactionId ? (
                      <TextLink
                        to={getAccountTransactionPath(item.transactionId)}
                        viewTransition
                      >
                        {item.reference}
                      </TextLink>
                    ) : (
                      item.reference
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatSigned(item.amount, record.currency)}
                  </p>
                  {decision && (
                    <Badge tone={decision.tone} className="mt-1">
                      {decision.label}
                      {item.decision!.outcome === "partial" &&
                        ` · ${formatSigned(item.decision!.amount, record.currency)}`}
                    </Badge>
                  )}
                </div>
              </div>
              {item.note && (
                <p className="mt-2 wrap-break-word text-sm text-secondary-text">
                  {item.note}
                </p>
              )}
              {item.decision?.note && (
                <p className="mt-2 wrap-break-word rounded-lg bg-hover px-3 py-2 text-sm text-foreground">
                  <span className="font-medium">ARB: </span>
                  {item.decision.note}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap justify-between gap-2 border-t border-border bg-hover/50 px-5 py-3 text-sm">
        <span className="text-secondary-text">
          Reported{" "}
          <strong className="tabular-nums text-foreground">
            {formatSigned(claimed, record.currency)}
          </strong>
        </span>
        {decided && (
          <span className="text-secondary-text">
            Agreed{" "}
            <strong className="tabular-nums text-foreground">
              {formatSigned(agreed, record.currency)}
            </strong>
          </span>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default ReconItemsCard;
