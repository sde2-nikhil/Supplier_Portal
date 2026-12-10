import Field from "@/components/ui/Field";
import { ArrowRightIcon, TruckIcon } from "@/assets/icons/icons";
import ShipmentLane from "@/features/shipment/components/ShipmentLane";
import ShipmentProgress from "@/features/shipment/components/ShipmentProgress";
import ShipmentStatusBadge from "@/features/shipment/components/ShipmentStatusBadge";
import type { ShipmentView } from "@/features/shipment/types";
import { transportLabel } from "@/features/shipment/utils";
import { cn } from "@/utils/cn";
import { getTodayIsoDate } from "@/utils/datePicker.utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { getShipmentDetailsPath } from "@/utils/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface ShipmentCardProps {
  view: ShipmentView;
  index?: number;
}

const ShipmentCard: FC<ShipmentCardProps> = ({ view, index = 0 }) => {
  const { shipment, po, logistics, lane, status } = view;
  const open = status !== "delivered" && status !== "cancelled";
  const overdue = open && shipment.expectedArrivalDate < getTodayIsoDate();

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      className={cn(
        "group relative animate-fade-up border-b border-border p-4 transition-colors last:border-b-0 hover:bg-hover sm:p-6",
        status === "action_needed" && "bg-danger-surface/30",
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            status === "cancelled"
              ? "bg-hover text-secondary-text"
              : "inverted",
          )}
        >
          <TruckIcon className="size-6" />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">
              <Link
                to={getShipmentDetailsPath(view.id)}
                viewTransition
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-foreground"
              >
                {view.id}
              </Link>
            </h2>
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              {po.product} · {transportLabel(view)} · {shipment.carrier}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start">
            <ShipmentStatusBadge status={status} />
            <Link to={getShipmentDetailsPath(view.id)} viewTransition>
              <ArrowRightIcon
                aria-hidden="true"
                className="hidden size-4 text-secondary-text transition-transform group-hover:translate-x-0.5 sm:block"
              />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
        <Field label="Route">
          <ShipmentLane
            origin={logistics.originCountry}
            destination={logistics.destinationCountry}
            lane={lane}
          />
        </Field>
        <Field label="Purchase order">{po.id}</Field>
        <Field label="Quantity">
          {formatQuantity(shipment.quantity, po.unit)}
        </Field>
        <Field label={status === "delivered" ? "Received" : "Expected arrival"}>
          <span className={cn(overdue && "font-medium text-danger")}>
            {status === "delivered" && shipment.deliveredAt
              ? formatDate(shipment.deliveredAt)
              : status === "cancelled"
                ? "—"
                : formatDate(shipment.expectedArrivalDate)}
          </span>
          {overdue && (
            <span className="block text-xs text-danger">Past due date</span>
          )}
        </Field>
      </div>

      <ShipmentProgress view={view} />
    </article>
  );
};

export default ShipmentCard;
