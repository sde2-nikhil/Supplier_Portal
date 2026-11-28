import Skeleton from "@/components/skeleton/Skeleton";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface LineProps {
  box: string;
  bar: string;
  className?: string;
}

const Line: FC<LineProps> = ({ box, bar, className }) => {
  return (
    <div className={cn("flex items-center", box)}>
      <Skeleton className={cn(bar, className)} />
    </div>
  );
};

export default Line;
