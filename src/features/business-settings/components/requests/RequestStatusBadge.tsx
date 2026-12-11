import Badge from "@/components/ui/Badge";
import type { BusinessRequest } from "@/features/business-settings/types";
import {
  getRequestPermissions,
  getRequestStatusMeta,
} from "@/features/business-settings/requestUtils";
import { type FC } from "react";

const RequestStatusBadge: FC<{ request: BusinessRequest }> = ({ request }) => {
  const meta = getRequestStatusMeta(request);
  const overdue = getRequestPermissions(request).reviewOverdue;
  return (
    <Badge dot tone={overdue ? "warning" : meta.tone}>
      {overdue ? "Review overdue" : meta.label}
    </Badge>
  );
};

export default RequestStatusBadge;
