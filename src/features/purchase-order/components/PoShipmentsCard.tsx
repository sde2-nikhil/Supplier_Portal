import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import ButtonLink from "@/components/ui/ButtonLink";
import { ArrowRightIcon, PlusIcon, TruckIcon } from "@/assets/icons/icons";
import type {
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import ShipmentLane from "@/features/shipment/components/ShipmentLane";
import ShipmentStatusBadge from "@/features/shipment/components/ShipmentStatusBadge";
import { toShipmentView, transportLabel } from "@/features/shipment/utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { getShipmentCreatePath, getShipmentDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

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
  const views = [...po.shipments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((shipment) => toShipmentView(po, shipment));
  const active = views.filter((view) => view.status !== "cancelled").length;

  return (
    <RecordSectionCard
      id="po-shipments"
      title="Shipments"
      description={
        views.length === 0
          ? "No shipments yet."
          : `${active} shipment${active === 1 ? "" : "s"}${views.length > active ? ` · ${views.length - active} cancelled` : ""}`
      }
      delay={delay}
      actions={
        permissions.canCreateShipment && (
          <ButtonLink
            to={getShipmentCreatePath(po.id)}
            variant="secondary"
            viewTransition
          >
            <PlusIcon className="size-4" />
            New shipment
          </ButtonLink>
        )
      }
    >
      {views.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-secondary-text">
          <TruckIcon aria-hidden="true" className="size-6" />
          {permissions.canCreateShipment
            ? "Create a shipment when you dispatch goods."
            : "Shipments appear here once the order is accepted."}
        </div>
      ) : (
        <ul className="-mx-2 divide-y divide-border">
          {views.map((view) => (
            <li key={view.id}>
              <Link
                to={getShipmentDetailsPath(view.id)}
                viewTransition
                className="group flex flex-col gap-2 rounded-lg px-2 py-4 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-foreground sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                    {view.id}
                    <ShipmentStatusBadge status={view.status} />
                    {view.shipment.replacement && (
                      <Badge tone="amber">Replacement</Badge>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-secondary-text">
                    {formatQuantity(view.shipment.quantity, po.unit)} ·{" "}
                    {transportLabel(view)} · {view.shipment.carrier}
                  </p>
                  <p className="mt-0.5 text-xs text-secondary-text">
                    {view.status === "delivered" && view.shipment.deliveredAt
                      ? `Received ${formatDate(view.shipment.deliveredAt)}`
                      : view.status === "cancelled"
                        ? "Cancelled — quantity returned to this order"
                        : `Dispatch ${formatDate(view.shipment.plannedDispatchDate)} · Arrive ${formatDate(view.shipment.expectedArrivalDate)}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <ShipmentLane
                    origin={view.logistics.originCountry}
                    destination={view.logistics.destinationCountry}
                    lane={view.lane}
                    withNames={false}
                  />
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 text-secondary-text transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </RecordSectionCard>
  );
};

export default PoShipmentsCard;
