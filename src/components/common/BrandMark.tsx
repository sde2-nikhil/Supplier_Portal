import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BrandMarkProps {
  className?: string;
}

const BrandMark: FC<BrandMarkProps> = ({ className }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-foreground",
        className,
      )}
    >
      <span className="text-2xl font-extrabold leading-none tracking-tighter">
        ARB
      </span>
      <span aria-hidden="true" className="h-6 w-px bg-border" />
      <span className="text-[10px] font-semibold uppercase leading-tight tracking-[0.14em]">
        Supplier
        <br />
        Portal
      </span>
    </span>
  );
};

export default BrandMark;
