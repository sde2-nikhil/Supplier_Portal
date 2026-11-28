import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const TransactionHistorySkeleton: FC = () => {
  return (
    <Panel>
      <div className="flex flex-col gap-1 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex h-6 items-center">
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex h-4 items-center">
          <Skeleton className="h-3 w-36" />
        </div>
      </div>

      <ResponsiveTableSkeleton
        columnCount={5}
        rowCount={4}
        showToolbar={false}
        withPanel={false}
        actionType="none"
        ariaLabel="Loading transactions"
      />

      <div className="flex flex-col gap-2 border-t border-border bg-success-surface px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-56 max-w-full" />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    </Panel>
  );
};

export default TransactionHistorySkeleton;
