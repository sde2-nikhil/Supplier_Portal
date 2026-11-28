import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const LatestPaymentCardSkeleton: FC = () => {
  return (
    <Panel className="p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-center md:gap-4">
        <div className="min-w-0">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="mt-1 flex h-5 items-center">
            <Skeleton className="h-3.5 w-48 max-w-full" />
          </div>
        </div>

        <div className="flex h-7 items-center justify-end md:justify-start">
          <Skeleton className="h-5 w-28" />
        </div>

        <div className="min-w-0">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="mt-2 h-3 w-44 max-w-full" />
        </div>

        <Skeleton className="h-10 w-32 justify-self-end rounded-lg" />
      </div>
    </Panel>
  );
};

export default LatestPaymentCardSkeleton;
