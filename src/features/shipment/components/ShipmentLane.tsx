import FlagIcon from "@/components/common/FlagIcon";
import Badge from "@/components/ui/Badge";
import { ArrowRightIcon } from "@/assets/icons/icons";
import { LANE_LABELS } from "@/features/shipment/constants";
import type { ShipmentLane as Lane } from "@/features/shipment/types";
import { countryNameFromIso } from "@/features/shipment/utils";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface ShipmentLaneProps {
  origin: string;
  destination: string;
  lane: Lane;
  withNames?: boolean;
  className?: string;
}

const ShipmentLane: FC<ShipmentLaneProps> = ({
  origin,
  destination,
  lane,
  withNames = true,
  className,
}) => {
  const from = countryNameFromIso(origin);
  const to = countryNameFromIso(destination);

  return (
    <span
      className={cn("inline-flex flex-wrap items-center gap-2", className)}
      aria-label={`${LANE_LABELS[lane]} shipment from ${from} to ${to}`}
    >
      <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
        <FlagIcon iso={origin} className="text-base" />
        {withNames && <span>{from}</span>}
        {lane === "international" && (
          <>
            <ArrowRightIcon
              aria-hidden="true"
              className="size-3.5 text-secondary-text"
            />
            <FlagIcon iso={destination} className="text-base" />
            {withNames && <span>{to}</span>}
          </>
        )}
      </span>
      <Badge tone={lane === "international" ? "amber" : "neutral"}>
        {LANE_LABELS[lane]}
      </Badge>
    </span>
  );
};

export default ShipmentLane;
