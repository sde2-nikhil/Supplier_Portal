import BalanceCard from "@/features/account-statement/components/BalanceCard";
import { formatCurrency } from "@/utils/format.utils";
import { type FC } from "react";

interface StatementBalanceSummaryProps {
  openingBalance: number | null;
  periodCredits: number;
  periodDebits: number;
  closingBalance: number | null;
  currency: string;
  hasInvalidDateRange: boolean;
}

const StatementBalanceSummary: FC<StatementBalanceSummaryProps> = ({
  openingBalance,
  periodCredits,
  periodDebits,
  closingBalance,
  currency,
  hasInvalidDateRange,
}) => {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <BalanceCard
        label="Opening balance"
        value={
          openingBalance === null
            ? "—"
            : formatCurrency(openingBalance, currency)
        }
        currency={currency}
      />

      <BalanceCard
        label="Period credits"
        value={formatCurrency(
          hasInvalidDateRange ? null : periodCredits,
          currency,
        )}
        currency={currency}
      />

      <BalanceCard
        label="Period debits"
        value={formatCurrency(
          hasInvalidDateRange ? null : periodDebits,
          currency,
        )}
        currency={currency}
      />

      <BalanceCard
        label="Closing payable"
        value={
          closingBalance === null
            ? "—"
            : formatCurrency(closingBalance, currency)
        }
        currency={currency}
        highlight
      />
    </div>
  );
};

export default StatementBalanceSummary;
