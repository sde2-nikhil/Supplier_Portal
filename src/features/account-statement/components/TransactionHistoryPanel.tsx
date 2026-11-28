import EmptyState from "@/components/common/EmptyState";
import type { ResponsiveColumn } from "@/components/common/ResponsiveDataTable";
import ResponsiveDataTable from "@/components/common/ResponsiveDataTable";
import { WalletIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import type { StatementRow } from "@/features/account-statement/types";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

interface TransactionHistoryPanelProps {
  rows: readonly StatementRow[];
  columns: readonly [
    ResponsiveColumn<StatementRow>,
    ...ResponsiveColumn<StatementRow>[],
  ];
  latestTransactionDate: string | null;
  hasInvalidDateRange: boolean;
  hasCompany: boolean;
  closingBalance: number | null;
  currency: string;
}

const TransactionHistoryPanel: FC<TransactionHistoryPanelProps> = ({
  rows,
  columns,
  latestTransactionDate,
  hasInvalidDateRange,
  hasCompany,
  closingBalance,
  currency,
}) => {
  return (
    <Panel>
      <div className="flex flex-col gap-1 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-semibold text-foreground">Transaction history</h2>
        <p className="text-xs text-secondary-text">
          Sample ledger ·{" "}
          {latestTransactionDate
            ? formatDate(latestTransactionDate)
            : "No transactions"}
        </p>
      </div>

      {hasInvalidDateRange ? (
        <EmptyState
          icon={WalletIcon}
          title="Choose a valid date range"
          description="The start date must be on or before the end date."
        />
      ) : !hasCompany ? (
        <EmptyState
          icon={WalletIcon}
          title="No company account available"
          description="Company statement data is not available."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={WalletIcon}
          title="No transactions in this period"
          description="Try a different date range."
        />
      ) : (
        <ResponsiveDataTable
          ariaLabel="Account statement transactions"
          rows={rows}
          columns={columns}
          getRowKey={(transaction) => transaction.id}
        />
      )}

      <div className="flex flex-col gap-2 border-t border-border bg-success-surface px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <span className="text-secondary-text">
          Closing balance payable to supplier
        </span>
        <strong className="tabular-nums text-foreground">
          {closingBalance === null
            ? "—"
            : formatCurrency(closingBalance, currency)}
        </strong>
      </div>
    </Panel>
  );
};

export default TransactionHistoryPanel;
