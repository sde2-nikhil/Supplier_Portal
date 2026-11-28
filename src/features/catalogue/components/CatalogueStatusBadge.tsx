import Badge from "@/components/ui/Badge";
import type { CatalogueStatus } from "@/features/catalogue/types";
import { type FC } from "react";

const STATUS_LABELS: Record<CatalogueStatus, string> = {
  approved: "Approved",
  under_review: "Under review",
  changes_requested: "Changes requested",
  draft: "Draft",
};

const STATUS_CLASSES: Record<CatalogueStatus, string> = {
  approved: "border-success-border bg-success-surface text-success-foreground",
  under_review: "border-info-border bg-info-surface text-info-foreground",
  changes_requested:
    "border-caution-border bg-caution-surface text-caution-foreground",
  draft: "border-warning-border bg-warning-surface text-warning-muted",
};

interface CatalogueStatusBadgeProps {
  status: CatalogueStatus;
}

const CatalogueStatusBadge: FC<CatalogueStatusBadgeProps> = ({ status }) => {
  return (
    <Badge dot className={STATUS_CLASSES[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
};

export default CatalogueStatusBadge;
