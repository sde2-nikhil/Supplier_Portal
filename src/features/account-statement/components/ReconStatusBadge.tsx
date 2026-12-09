import Badge from "@/components/ui/Badge";
import type { ReconStatus } from "@/features/account-statement/types";
import { getReconStatusMeta } from "@/features/account-statement/utils";
import { type FC } from "react";

const ReconStatusBadge: FC<{
  status: ReconStatus;
  overdue?: boolean;
  className?: string;
}> = ({ status, overdue = false, className }) => {
  const meta = getReconStatusMeta(status);
  return (
    <Badge tone={overdue ? "danger" : meta.tone} dot className={className}>
      {overdue ? "Reply overdue" : meta.label}
    </Badge>
  );
};

export default ReconStatusBadge;
