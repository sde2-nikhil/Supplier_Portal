import BalanceCardSkeleton from "@/features/account-statement/components/skeleton/BalanceCardSkeleton";
import { type FC } from "react";

const BALANCE_CARD_COUNT = 4;

const StatementBalanceSummarySkeleton: FC = () => {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {Array.from({ length: BALANCE_CARD_COUNT }, (_, index) => (
        <BalanceCardSkeleton
          key={index}
          highlight={index === BALANCE_CARD_COUNT - 1}
        />
      ))}
    </div>
  );
};

export default StatementBalanceSummarySkeleton;
