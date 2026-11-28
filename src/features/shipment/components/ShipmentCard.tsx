import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { ArrowRightIcon, TruckIcon } from "@/components/ui/icons";
import ShipmentProgress from "@/features/shipment/components/ShipmentProgress";
import type { Shipment, ShipmentStatus } from "@/features/shipment/types";
import { formatDate, formatQuantity } from "@/utils/format.utils";

const STATUS: Record<
  ShipmentStatus,
  { label: string; tone: "neutral" | "attention" }
> = {
  in_transit: { label: "In transit", tone: "neutral" },
  receipt_in_progress: { label: "Receipt in progress", tone: "attention" },
  delivered: { label: "Delivered", tone: "neutral" },
};

interface ShipmentCardProps {
  shipment: Shipment;
  onViewTracking: (shipment: Shipment) => void;
}

const ShipmentCard = ({ shipment, onViewTracking }: ShipmentCardProps) => {
  const status = STATUS[shipment.status];
  const progressId = `shipment-progress-${shipment.id}`;

  return (
    <article className="border-b border-border p-4 transition-colors hover-invert last:border-b-0 last:hover:rounded-b-xl sm:p-6">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg inverted">
          <TruckIcon className="size-6" />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="wrap-break-word text-sm font-medium text-foreground">
              <button
                type="button"
                onClick={() => onViewTracking(shipment)}
                className="text-left hover:underline hover:underline-offset-4 focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none"
              >
                {shipment.id || "Shipment ID unavailable"}
              </button>
            </h2>
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              {shipment.description || "Shipment details unavailable"}
            </p>
          </div>

          <Badge className="self-start" tone={status.tone} dot>
            {status.label}
          </Badge>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto]">
        <div className="min-w-0">
          <p className="text-xs text-secondary-text">Purchase order</p>
          <p className="mt-1 wrap-break-word text-sm text-foreground">
            {shipment.purchaseOrderId || "—"}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-secondary-text">Quantity</p>
          <p className="mt-1 wrap-break-word text-sm text-foreground">
            {formatQuantity(shipment.quantity, shipment.unit)}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-secondary-text">Expected arrival</p>
          <p className="mt-1 wrap-break-word text-sm text-foreground">
            {formatDate(shipment.expectedArrival)}
          </p>
        </div>

        <Button
          variant="secondary"
          className="col-span-2 w-fit whitespace-nowrap sm:col-span-3 sm:justify-self-end xl:col-span-1"
          aria-controls={progressId}
          onClick={() => onViewTracking(shipment)}
        >
          View tracking
          <ArrowRightIcon className="size-4" />
        </Button>
      </div>

      <ShipmentProgress
        id={progressId}
        completedSteps={shipment.completedSteps}
      />
    </article>
  );
};

export default ShipmentCard;
