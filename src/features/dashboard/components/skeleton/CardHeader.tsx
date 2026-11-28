import Skeleton from "@/components/skeleton/Skeleton";
import Line from "@/features/dashboard/components/skeleton/Line";
import { type FC } from "react";

interface CardHeaderProps {
  subtitle?: boolean;
  action?: boolean;
}

const CardHeader: FC<CardHeaderProps> = ({
  subtitle = false,
  action = true,
}) => {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <Line box="h-7" bar="h-5 w-40 sm:w-48" />
        {subtitle && (
          <Line box="mt-1 h-5" bar="h-3.5 w-56 max-w-full sm:w-72" />
        )}
      </div>
      {action && <Skeleton className="h-4 w-16 shrink-0 sm:w-24" />}
    </div>
  );
};

export default CardHeader;
