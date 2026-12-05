import type { RfqQuoteTotals, RfqTaxRate } from "@/features/rfq/types";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

interface QuoteTotalsProps {
  totals: RfqQuoteTotals | null;
  currency: string;
  taxRate: RfqTaxRate;
  className?: string;
}

const QuoteTotals: FC<QuoteTotalsProps> = ({
  totals,
  currency,
  taxRate,
  className,
}) => {
  const money = (value: number | undefined) =>
    formatCurrency(value ?? Number.NaN, currency);

  return (
    <dl className={cn("space-y-2 text-sm", className)}>
      <div className="flex justify-between gap-4">
        <dt className="text-secondary-text">Subtotal</dt>
        <dd className="tabular-nums text-foreground">
          {money(totals?.subtotal)}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-secondary-text">Freight</dt>
        <dd className="tabular-nums text-foreground">
          {money(totals?.freight)}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-secondary-text">Tax ({taxRate}%)</dt>
        <dd className="tabular-nums text-foreground">{money(totals?.tax)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <dt className="font-medium text-foreground">Total</dt>
        <dd
          key={totals?.total ?? "none"}
          aria-live="polite"
          className="animate-fade-in text-2xl font-semibold tabular-nums text-foreground"
        >
          {money(totals?.total)}
        </dd>
      </div>
    </dl>
  );
};

export default QuoteTotals;
