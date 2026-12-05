import Skeleton from "@/components/skeleton/Skeleton";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

const ProfileSkeleton: FC = () => {
  return (
    <div className="space-y-6">
      <Panel>
        <Skeleton className="h-24 w-full rounded-none sm:h-28" />
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="-mt-10 flex items-end justify-between gap-4 sm:-mt-12">
            <Skeleton className="size-20 rounded-2xl border-4 border-surface sm:size-22" />
            <Skeleton className="h-10 w-40" />
          </div>
          <Skeleton className="mt-4 h-7 w-64 max-w-full" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>
        <div className="border-t border-border px-5 py-4 sm:px-6">
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        {[5, 3].map((count, panel) => (
          <Panel key={panel}>
            <div className="space-y-2 border-b border-border px-5 py-4 sm:px-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56 max-w-full" />
            </div>
            <div className="grid gap-1 p-2 sm:grid-cols-2 sm:p-3">
              {Array.from({ length: count }, (_, index) => (
                <div key={index} className="flex items-start gap-3 p-3">
                  <Skeleton className="size-9 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3 w-24 max-w-full" />
                    <Skeleton className="h-4 w-36 max-w-full" />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
};

export default ProfileSkeleton;
