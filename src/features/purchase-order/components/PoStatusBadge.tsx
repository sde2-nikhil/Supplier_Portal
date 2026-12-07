import Badge from "@/components/ui/Badge";
import type { PoDisplayStatus } from "@/features/purchase-order/types";
import { getPoStatusMeta } from "@/features/purchase-order/utils";
import { type FC } from "react";

const PoStatusBadge: FC<{ status: PoDisplayStatus; className?: string }> = ({
  status,
  className,
}) => {
  const meta = getPoStatusMeta(status);
  return (
    <Badge tone={meta.tone} dot className={className}>
      {meta.label}
    </Badge>
  );
};

export default PoStatusBadge;
