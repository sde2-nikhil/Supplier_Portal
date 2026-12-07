import DownloadButton from "@/components/common/DownloadButton";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import { PlusIcon, TruckIcon } from "@/components/ui/icons";
import { TRANSPORT_OPTIONS } from "@/features/purchase-order/constants";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  downloadPoDocument,
  downloadShipmentNotice,
  optionLabel,
} from "@/features/purchase-order/utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { getPurchaseOrderActionPath } from "@/utils/routes";
import { type FC } from "react";

interface PoShipmentsCardProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  delay?: number;
}

const PoShipmentsCard: FC<PoShipmentsCardProps> = ({
  po,
  permissions,
  delay,
}) => {
  const shipments = [...po.shipments].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  return (
    <RecordSectionCard
      id="po-shipments"
      title="Shipments"
      description={
        shipments.length === 0
          ? "No shipments yet."
          : `${shipments.length} shipment${shipments.length === 1 ? "" : "s"}`
      }
      delay={delay}
      actions={
        permissions.canCreateShipment && (
          <ButtonLink
            to={getPurchaseOrderActionPath(po.id, "shipment")}
            variant="secondary"
            viewTransition
          >
            <PlusIcon className="size-4" />
            New shipment
          </ButtonLink>
        )
      }
    >
      {shipments.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-secondary-text">
          <TruckIcon aria-hidden="true" className="size-6" />
          {permissions.canCreateShipment
            ? "Create a shipment notice when you dispatch goods."
            : "Shipments appear here once the order is accepted."}
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {shipments.map((shipment) => (
            <li
              key={shipment.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                  {shipment.id}
                  <Badge
                    tone={shipment.status === "delivered" ? "success" : "info"}
                    dot
                  >
                    {shipment.status === "delivered"
                      ? "Delivered"
                      : "In transit"}
                  </Badge>
                  {shipment.replacement && (
                    <Badge tone="amber">Replacement</Badge>
                  )}
                </p>
                <p className="mt-1 text-sm text-secondary-text">
                  {formatQuantity(shipment.quantity, po.unit)} ·{" "}
                  {optionLabel(TRANSPORT_OPTIONS, shipment.transportMode)} ·{" "}
                  {shipment.carrier}
                  {shipment.trackingReference &&
                    ` · ${shipment.trackingReference}`}
                </p>
                <p className="mt-0.5 text-xs text-secondary-text">
                  {shipment.status === "delivered" && shipment.deliveredAt
                    ? `Delivered ${formatDate(shipment.deliveredAt)}`
                    : `Dispatch ${formatDate(shipment.plannedDispatchDate)} · Arrive ${formatDate(shipment.expectedArrivalDate)}`}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {shipment.documents.map((file) => (
                  <DownloadButton
                    key={file.id}
                    iconOnly
                    label={`Download ${file.name}`}
                    onDownload={() => downloadPoDocument(po, file)}
                  />
                ))}
                <DownloadButton
                  label="ASN"
                  onDownload={() => downloadShipmentNotice(po, shipment)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </RecordSectionCard>
  );
};

export default PoShipmentsCard;
