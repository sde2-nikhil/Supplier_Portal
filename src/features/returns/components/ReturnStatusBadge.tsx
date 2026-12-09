import Badge from "@/components/ui/Badge";
import type { ReturnStatus } from "@/features/returns/types";
import { getReturnStatusMeta } from "@/features/returns/utils";
import { type FC } from "react";

const ReturnStatusBadge: FC<{
  status: ReturnStatus;
  overdue?: boolean;
  className?: string;
}> = ({ status, overdue = false, className }) => {
  const meta = getReturnStatusMeta(status);
  return (
    <Badge tone={overdue ? "danger" : meta.tone} dot className={className}>
      {overdue ? "Response overdue" : meta.label}
    </Badge>
  );
};

export default ReturnStatusBadge;
