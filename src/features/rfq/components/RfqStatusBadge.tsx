import Badge from "@/components/ui/Badge";
import type { RfqDisplayStatus } from "@/features/rfq/types";
import { getStatusMeta } from "@/features/rfq/utils";
import { type FC } from "react";

interface RfqStatusBadgeProps {
  status: RfqDisplayStatus;
  className?: string;
}

const RfqStatusBadge: FC<RfqStatusBadgeProps> = ({ status, className }) => {
  const meta = getStatusMeta(status);
  return (
    <Badge tone={meta.tone} dot className={className}>
      {meta.label}
    </Badge>
  );
};

export default RfqStatusBadge;
