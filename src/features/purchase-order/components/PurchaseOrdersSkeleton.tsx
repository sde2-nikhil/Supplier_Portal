import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import Skeleton from "@/components/skeleton/Skeleton";

const PurchaseOrdersSkeleton = () => (
  <>
    <div
      aria-hidden="true"
      className="mb-4 flex gap-6 overflow-hidden border-b border-border"
    >
      {["w-24", "w-32", "w-20", "w-20"].map((width, index) => (
        <Skeleton key={index} className={`h-5 shrink-0 ${width} bg-foreground/15!`} />
      ))}
    </div>

    <ResponsiveTableSkeleton
      columnCount={5}
      rowCount={4}
      actionType="icon"
      ariaLabel="Loading purchase orders"
    />
  </>
);

export default PurchaseOrdersSkeleton;
