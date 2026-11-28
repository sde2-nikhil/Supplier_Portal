import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const ProfileSkeleton: FC = () => {
  return (
    <div className="space-y-6">
      <Panel className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Skeleton className="size-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-48 max-w-full" />
              <Skeleton className="h-4 w-56 max-w-full" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
          <Skeleton className="h-10 w-36" />
        </div>
      </Panel>

      <Panel className="p-5 sm:p-6">
        <Skeleton className="h-6 w-48" />
        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 min-[22.5rem]:grid-cols-2 sm:mt-7 sm:gap-y-7">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28 max-w-full" />
              <Skeleton className="h-5 w-40 max-w-full" />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};

export default ProfileSkeleton;
