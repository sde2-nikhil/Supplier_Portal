import RecordCallout from "@/components/record/RecordCallout";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type {
  ReconPermissions,
  Reconciliation,
} from "@/features/account-statement/types";
import { formatSigned, isZero } from "@/features/account-statement/utils";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

interface ReconBalanceCardProps {
  record: Reconciliation;
  permissions: ReconPermissions;
  delay?: number;
}

const ReconBalanceCard: FC<ReconBalanceCardProps> = ({
  record,
  permissions: p,
  delay,
}) => {
  const money = (value: number) => formatCurrency(value, record.currency);
  const matched = isZero(p.difference);

  const tiles = [
    { label: "Per ARB's ledger", value: money(record.arbBalance) },
    { label: "Per your books", value: money(record.supplierBalance) },
    {
      label: "Difference",
      value: formatSigned(p.difference, record.currency),
      tone: matched ? "success" : "danger",
    },
  ] as const;

  return (
    <RecordSectionCard
      title="Balance comparison"
      description={`What ARB owes you at the close of ${formatDate(record.periodTo)}`}
      delay={delay}
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {tiles.map((tile, index) => (
            <div
              key={tile.label}
              style={{ animationDelay: `${index * 60}ms` }}
              className={cn(
                "animate-fade-up rounded-xl border p-4",
                "tone" in tile &&
                  tile.tone === "success" &&
                  "border-success-border bg-success-surface/60",
                "tone" in tile &&
                  tile.tone === "danger" &&
                  "border-danger-border bg-danger-surface/40",
                !("tone" in tile) && "border-border bg-surface",
              )}
            >
              <p className="text-xs text-secondary-text">{tile.label}</p>
              <p className="mt-1 wrap-break-word text-xl font-semibold tabular-nums text-foreground">
                {tile.value}
              </p>
            </div>
          ))}
        </div>

        {record.kind === "difference" && !isZero(p.unexplained) && (
          <RecordCallout
            tone="warning"
            title="Part of the difference isn't explained"
          >
            Your lines add up to {formatSigned(p.explained, record.currency)};{" "}
            {formatSigned(p.unexplained, record.currency)} has no line yet. ARB
            finance may ask about it.
          </RecordCallout>
        )}

        {record.note && (
          <p className="wrap-break-word rounded-xl bg-hover p-4 text-sm text-foreground">
            {record.note}
          </p>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default ReconBalanceCard;
