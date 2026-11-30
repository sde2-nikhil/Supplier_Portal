import Badge from "@/components/ui/Badge";
import type { CatalogueStatus } from "@/features/catalogue/types";
import { type ComponentProps, type FC } from "react";

type BadgeTone = NonNullable<ComponentProps<typeof Badge>["tone"]>;

const STATUS_LABELS: Record<CatalogueStatus, string> = {
  approved: "Approved",
  under_review: "Under review",
  changes_requested: "Changes requested",
  draft: "Draft",
};

const STATUS_TONES: Record<CatalogueStatus, BadgeTone> = {
  approved: "success",
  under_review: "info",
  changes_requested: "danger",
  draft: "amber",
};

interface CatalogueStatusBadgeProps {
  status: CatalogueStatus;
}

const CatalogueStatusBadge: FC<CatalogueStatusBadgeProps> = ({ status }) => {
  return (
    <Badge dot tone={STATUS_TONES[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
};

export default CatalogueStatusBadge;
