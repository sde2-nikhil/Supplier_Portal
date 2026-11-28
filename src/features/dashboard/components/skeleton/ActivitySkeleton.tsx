import Skeleton from "@/components/skeleton/Skeleton";
import CardHeader from "@/features/dashboard/components/skeleton/CardHeader";
import CardShell from "@/features/dashboard/components/skeleton/CardShell";
import Line from "@/features/dashboard/components/skeleton/Line";
import { type FC } from "react";

const ActivitySkeleton: FC = () => {
  return (
    <CardShell>
      <CardHeader />
      <ol className="grid grid-cols-1 gap-x-6 gap-y-6 p-5 @sm:grid-cols-2 sm:p-6 md:ml-8 md:mr-6 md:block md:px-0 md:py-6">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className="relative pl-5 md:pb-6 md:pl-6 md:last:pb-0">
            <Skeleton className="absolute left-0 top-1.5 size-2.5 rounded-full" />
            <Line box="h-6" bar="h-4 w-36" />
            <Line box="mt-0.5 h-5" bar="h-3.5 w-full max-w-52" />
            <Line box="mt-1 h-4" bar="h-3 w-16" />
          </li>
        ))}
      </ol>
    </CardShell>
  );
};

export default ActivitySkeleton;
