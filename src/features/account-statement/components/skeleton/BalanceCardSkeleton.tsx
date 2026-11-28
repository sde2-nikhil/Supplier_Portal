import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BalanceCardSkeletonProps {
  highlight?: boolean;
}

const BalanceCardSkeleton: FC<BalanceCardSkeletonProps> = ({ highlight }) => {
  return (
    <Panel
      className={cn(
        "h-full p-4 sm:p-5",
        highlight && "border-success-border! bg-success-surface!",
      )}
    >
      <div className="flex h-5 items-center">
        <Skeleton className="h-3.5 w-24" />
      </div>
      <div className="mt-2 flex h-8 items-center">
        <Skeleton className="h-6 w-32 max-w-full" />
      </div>
      <div className="mt-2 flex h-4 items-center">
        <Skeleton className="h-3 w-40 max-w-full" />
      </div>
    </Panel>
  );
};

export default BalanceCardSkeleton;
