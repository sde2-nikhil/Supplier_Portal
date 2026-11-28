import GridSkeleton from "@/components/skeleton/GridSkeleton";
import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Skeleton from "@/components/skeleton/Skeleton";
import { type FC } from "react";

interface CatalogueSkeletonProps {
  view: "list" | "grid";
}

const CatalogueSkeleton: FC<CatalogueSkeletonProps> = ({ view }) => {
  return (
    <>
      <div
        aria-hidden="true"
        className="mb-5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap"
      >
        {["w-[120px]", "w-[110px]", "w-[110px]", "w-[130px]"].map(
          (widthClass, index) => (
            <Skeleton
              key={`${widthClass}-${index}`}
              className={`h-5 ${widthClass} bg-foreground/15!`}
            />
          ),
        )}
      </div>

      {view === "grid" ? (
        <GridSkeleton gripType="catalogue" />
      ) : (
        <ResponsiveTableSkeleton columnCount={5} rowCount={4} showViewBar />
      )}
    </>
  );
};

export default CatalogueSkeleton;
