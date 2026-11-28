import Logo from "@/components/common/Logo";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BrandPanelProps {
  className?: string;
}

const BrandPanel: FC<BrandPanelProps> = ({ className }) => {
  return (
    <aside className={cn("relative overflow-hidden bg-hover", className)}>
      <div className="relative z-10 flex flex-1 flex-col justify-center px-12 xl:px-20">
        <Logo size="lg" />
        <p className="mt-2 text-sm text-secondary-text">
          Partner. Procure. Grow.
        </p>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 600 420"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full text-foreground"
      >
        <path d="M0 420V120l320 300z" fill="currentColor" opacity="0.06" />
        <path
          d="M600 420V150C430 160 300 270 280 420z"
          fill="currentColor"
          opacity="0.14"
        />
        <path
          d="M0 420c0-130 90-230 220-250 90-14 170 20 230 80L330 420z"
          fill="currentColor"
          opacity="0.3"
        />
      </svg>
    </aside>
  );
};

export default BrandPanel;
