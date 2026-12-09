import { ShieldIcon } from "@/assets/icons/icons";
import AttachmentList from "@/components/common/AttachmentList";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import type { ShipmentView } from "@/features/shipment/types";
import { downloadShipmentDocument } from "@/features/shipment/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { getShipmentActionPath } from "@/utils/routes";
import { type FC } from "react";

interface ShipmentCustomsCardProps {
  view: ShipmentView;
  delay?: number;
}

const ShipmentCustomsCard: FC<ShipmentCustomsCardProps> = ({ view, delay }) => {
  const query = view.logistics.customsQuery;
  if (!query) return null;

  const open = !query.response && !query.resolvedAt;
  const badge = query.resolvedAt
    ? { tone: "success" as const, label: "Resolved" }
    : query.response
      ? { tone: "info" as const, label: "Under review" }
      : { tone: "danger" as const, label: "Waiting for you" };

  return (
    <RecordSectionCard
      id="shipment-customs"
      title="Customs query"
      description={`Raised ${formatIstDateTime(query.raisedAt)}`}
      delay={delay}
      className={open ? "border-danger-border" : undefined}
      actions={
        <Badge tone={badge.tone} dot>
          {badge.label}
        </Badge>
      }
    >
      <div className="flex gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-hover">
          <ShieldIcon aria-hidden="true" className="size-4 text-foreground" />
        </span>
        <div className="min-w-0 space-y-2 text-sm">
          <p className="text-foreground">{query.message}</p>
          <p className="text-secondary-text">
            <span className="font-medium text-foreground">Requested: </span>
            {query.requestedDocuments}
          </p>
        </div>
      </div>

      {query.response && (
        <div className="mt-5 border-t border-border pt-5">
          <h3 className="text-sm font-semibold text-foreground">
            Your reply · {formatIstDateTime(query.response.at)}
          </h3>
          <p className="mt-2 text-sm text-secondary-text">
            {query.response.note}
          </p>
          <AttachmentList
            className="mt-3"
            files={query.response.documents}
            onDownload={(file) => downloadShipmentDocument(view, file)}
          />
        </div>
      )}

      {open && (
        <ButtonLink
          to={getShipmentActionPath(view.id, "customs")}
          viewTransition
          className="mt-5"
        >
          Reply to customs
        </ButtonLink>
      )}
    </RecordSectionCard>
  );
};

export default ShipmentCustomsCard;
