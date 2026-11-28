import { BUTTON_POSITION, ROW } from "@/components/common/ActionListItem";
import Skeleton from "@/components/skeleton/Skeleton";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const ActionListItemSkeleton: FC = () => {
  return (
    <li className={ROW}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <Skeleton className="size-10 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-40 max-w-full" />
          </div>
          <div className="mt-0.5 flex h-5 items-center">
            <Skeleton className="h-3.5 w-full max-w-72" />
          </div>
        </div>
      </div>
      <Skeleton
        className={cn("h-10 w-32 shrink-0 rounded-lg", BUTTON_POSITION)}
      />
    </li>
  );
};

export default ActionListItemSkeleton;
