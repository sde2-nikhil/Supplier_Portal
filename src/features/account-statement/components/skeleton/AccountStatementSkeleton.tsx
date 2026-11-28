import LatestPaymentCardSkeleton from "@/features/account-statement/components/skeleton/LatestPaymentCardSkeleton";
import PageNoticeSkeleton from "@/features/account-statement/components/skeleton/PageNoticeSkeleton";
import StatementBalanceSummarySkeleton from "@/features/account-statement/components/skeleton/StatementBalanceSummarySkeleton";
import StatementFiltersSkeleton from "@/features/account-statement/components/skeleton/StatementFiltersSkeleton";
import TransactionHistorySkeleton from "@/features/account-statement/components/skeleton/TransactionHistorySkeleton";
import type { FC } from "react";

const AccountStatementSkeleton: FC = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading account statement"
    className="space-y-6"
  >
    <StatementFiltersSkeleton />
    <StatementBalanceSummarySkeleton />
    <TransactionHistorySkeleton />
    <PageNoticeSkeleton />
    <LatestPaymentCardSkeleton />
    <span className="sr-only">Loading account statement…</span>
  </div>
);

export default AccountStatementSkeleton;
