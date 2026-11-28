import ResponsiveTableSkeleton from "@/components/skeleton/ResponsiveTableSkeleton";
import CardHeader from "@/features/dashboard/components/skeleton/CardHeader";
import CardShell from "@/features/dashboard/components/skeleton/CardShell";
import { type FC } from "react";

const OrdersSkeleton: FC = () => {
  return (
    <CardShell>
      <CardHeader subtitle />
      <ResponsiveTableSkeleton
        columnCount={5}
        rowCount={3}
        showToolbar={false}
        withPanel={false}
        actionType="icon"
        ariaLabel="Loading recent purchase orders"
      />
    </CardShell>
  );
};

export default OrdersSkeleton;
