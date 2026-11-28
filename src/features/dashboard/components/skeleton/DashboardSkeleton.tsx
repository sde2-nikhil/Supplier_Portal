import ActivitySkeleton from "@/features/dashboard/components/skeleton/ActivitySkeleton";
import AttentionSkeleton from "@/features/dashboard/components/skeleton/AttentionSkeleton";
import HelpSkeleton from "@/features/dashboard/components/skeleton/HelpSkeleton";
import OrdersSkeleton from "@/features/dashboard/components/skeleton/OrdersSkeleton";
import StatCardSkeleton from "@/features/dashboard/components/skeleton/StatCardSkeleton";
import { type FC } from "react";

const DashboardSkeleton: FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your dashboard"
      className="space-y-6"
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <AttentionSkeleton />
        <ActivitySkeleton />
      </div>

      <OrdersSkeleton />
      <HelpSkeleton />

      <span className="sr-only">Loading…</span>
    </div>
  );
};

export default DashboardSkeleton;
