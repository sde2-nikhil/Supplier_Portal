import Badge from "@/components/ui/Badge";
import type { ShipmentStatus } from "@/features/shipment/types";
import { getShipmentStatusMeta } from "@/features/shipment/utils";
import { type FC } from "react";

const ShipmentStatusBadge: FC<{
  status: ShipmentStatus;
  className?: string;
}> = ({ status, className }) => {
  const meta = getShipmentStatusMeta(status);
  return (
    <Badge tone={meta.tone} dot className={className}>
      {meta.label}
    </Badge>
  );
};

export default ShipmentStatusBadge;
