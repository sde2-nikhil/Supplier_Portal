import DownloadButton from "@/components/common/DownloadButton";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { STAGE_LABELS } from "@/features/shipment/constants";
import type {
  ShipmentPermissions,
  ShipmentView,
} from "@/features/shipment/types";
import {
  downloadShipmentAsn,
  getShipmentStatusMeta,
} from "@/features/shipment/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import { getInvoiceCreatePath, getShipmentActionPath } from "@/utils/routes";
import { type FC } from "react";
import Arrow from "@/components/icons/Arrow";

interface ShipmentStatusHeroProps {
  view: ShipmentView;
  permissions: ShipmentPermissions;
  busy: boolean;
  onCancel: () => void;
}

const ShipmentStatusHero: FC<ShipmentStatusHeroProps> = ({
  view,
  permissions: p,
  busy,
  onCancel,
}) => {
  const meta = getShipmentStatusMeta(view.status);
  const { shipment, logistics, po } = view;
  const lastDelay = logistics.delays[logistics.delays.length - 1];
  const query = logistics.customsQuery;

  const headline = p.arrivalOverdue
    ? "The expected arrival date has passed"
    : meta.headline;

  return (
    <RecordStatusHero
      tone={
        p.arrivalOverdue && view.status !== "action_needed"
          ? "danger"
          : meta.tone
      }
      headline={headline}
      description={
        p.arrivalOverdue
          ? "Tell the buyer the new arrival date, or post where the goods are now."
          : meta.description
      }
      actions={
        <>
          {p.canCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={busy}>
              Cancel shipment
            </Button>
          )}
          {p.canRespondCustoms && (
            <ButtonLink
              to={getShipmentActionPath(view.id, "customs")}
              viewTransition
              className="group"
            >
              Reply to customs
              <Arrow />
            </ButtonLink>
          )}
          {p.canReportDelay && !p.canRespondCustoms && (
            <ButtonLink
              to={getShipmentActionPath(view.id, "delay")}
              variant={p.arrivalOverdue ? "primary" : "secondary"}
              viewTransition
            >
              Report delay
            </ButtonLink>
          )}
          {p.canPostUpdate && !p.canRespondCustoms && (
            <ButtonLink
              to={getShipmentActionPath(view.id, "update")}
              variant={p.arrivalOverdue ? "secondary" : "primary"}
              viewTransition
              className="group"
            >
              {p.nextSupplierStage
                ? `Mark “${STAGE_LABELS[p.nextSupplierStage]}”`
                : "Post update"}
              <Arrow />
            </ButtonLink>
          )}
          {p.canInvoice && (
            <ButtonLink
              to={getInvoiceCreatePath(po.id)}
              viewTransition
              className="group"
            >
              Submit invoice
              <Arrow />
            </ButtonLink>
          )}
          {(view.status === "delivered" || view.status === "cancelled") && (
            <DownloadButton
              label="Shipment notice"
              variant={p.canInvoice ? "secondary" : "primary"}
              onDownload={() => downloadShipmentAsn(view)}
            />
          )}
        </>
      }
    >
      {view.status !== "delivered" && view.status !== "cancelled" && (
        <RecordHeroNote tone={p.arrivalOverdue ? "danger" : "default"}>
          Expected at {logistics.destinationLocation} on{" "}
          {formatDate(shipment.expectedArrivalDate)}
          {lastDelay &&
            ` (moved from ${formatDate(lastDelay.previousArrival)})`}
          .
        </RecordHeroNote>
      )}
      {p.lateAgainstPo && (
        <RecordHeroNote tone="danger">
          That's after the PO delivery date of {formatDate(po.deliveryDate)}.
        </RecordHeroNote>
      )}
      {query && !query.resolvedAt && (
        <RecordHeroNote tone={query.response ? "default" : "danger"}>
          {query.response
            ? `You replied on ${formatIstDateTime(query.response.at)}. Customs is reviewing.`
            : `Customs asked for: ${query.requestedDocuments}.`}
        </RecordHeroNote>
      )}
      {view.status === "delivered" && shipment.deliveredAt && (
        <RecordHeroNote>
          Received on {formatIstDateTime(shipment.deliveredAt)} at{" "}
          {logistics.destinationLocation}.
        </RecordHeroNote>
      )}
      {view.status === "cancelled" && logistics.cancelReason && (
        <RecordHeroNote tone="lock">
          Cancelled{" "}
          {logistics.cancelledAt && formatIstDateTime(logistics.cancelledAt)}:{" "}
          {logistics.cancelReason}
        </RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default ShipmentStatusHero;
