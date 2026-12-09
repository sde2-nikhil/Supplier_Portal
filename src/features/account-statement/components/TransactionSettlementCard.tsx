import RecordSectionCard from "@/components/record/RecordSectionCard";
import TextLink from "@/components/ui/TextLink";
import type { TransactionView } from "@/features/account-statement/types";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getAccountTransactionPath } from "@/utils/routes";
import { type FC } from "react";

const COPY: Record<
  TransactionView["transaction"]["type"],
  {
    title: string;
    description: string;
    empty: string;
    settled: string;
    open: string;
  }
> = {
  purchase_invoice: {
    title: "Payment progress",
    description: "Payments and debit notes ARB applied to this invoice.",
    empty: "Nothing has been paid against this invoice yet.",
    settled: "Settled",
    open: "Outstanding",
  },
  payment: {
    title: "Where this payment went",
    description: "Invoices this payment settles.",
    empty:
      "ARB hasn't allocated this payment to an invoice yet. It still reduces your balance.",
    settled: "Allocated",
    open: "Unallocated",
  },
  debit_note: {
    title: "Applied to",
    description: "The invoice this deduction was taken from.",
    empty: "Not yet applied to an invoice.",
    settled: "Applied",
    open: "Not applied",
  },
  adjustment: {
    title: "Settlement",
    description: "Adjustments change your balance directly.",
    empty: "This entry isn't allocated to an invoice.",
    settled: "Posted",
    open: "—",
  },
};

interface TransactionSettlementCardProps {
  view: TransactionView;
  delay?: number;
}

const TransactionSettlementCard: FC<TransactionSettlementCardProps> = ({
  view,
  delay,
}) => {
  const copy = COPY[view.transaction.type] ?? COPY.adjustment;
  const money = (value: number) => formatCurrency(value, view.currency);
  const percent =
    view.amount > 0
      ? Math.min(100, Math.round((view.settled / view.amount) * 100))
      : 0;
  const showMeter = view.transaction.type !== "adjustment";

  return (
    <RecordSectionCard
      id="transaction-settlement"
      title={copy.title}
      description={copy.description}
      delay={delay}
    >
      <div className="space-y-5">
        {showMeter && (
          <div>
            <div className="flex items-end justify-between gap-3 text-sm">
              <span className="text-secondary-text">
                {copy.settled}{" "}
                <strong className="tabular-nums text-foreground">
                  {money(view.settled)}
                </strong>
              </span>
              <span className="text-secondary-text">
                {copy.open}{" "}
                <strong className="tabular-nums text-foreground">
                  {money(view.outstanding)}
                </strong>
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${copy.settled} ${percent}%`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="mt-2 h-2 overflow-hidden rounded-full bg-hover"
            >
              <div
                className="h-full rounded-full bg-success-border transition-[width] duration-700 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}

        {view.lines.length === 0 ? (
          <p className="rounded-xl bg-hover p-4 text-sm text-secondary-text">
            {copy.empty}
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {view.lines.map((line) => (
              <li
                key={`${line.reference}-${line.amount}`}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  {line.id ? (
                    <TextLink
                      to={getAccountTransactionPath(line.id)}
                      viewTransition
                      className="font-medium"
                    >
                      {line.reference}
                    </TextLink>
                  ) : (
                    <span className="font-medium text-foreground">
                      {line.reference}
                    </span>
                  )}
                  <p className="mt-0.5 truncate text-xs text-secondary-text">
                    {line.label}
                    {line.date && ` · ${formatDate(line.date)}`}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                  {money(line.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </RecordSectionCard>
  );
};

export default TransactionSettlementCard;
