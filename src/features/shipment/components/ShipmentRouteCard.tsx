import { TruckIcon } from "@/assets/icons/icons";
import FlagIcon from "@/components/common/FlagIcon";
import RecordFacts from "@/components/record/RecordFacts";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import type { RecordFact } from "@/components/record/types";
import TextLink from "@/components/ui/TextLink";
import type { ShipmentView } from "@/features/shipment/types";
import { countryNameFromIso, transportLabel } from "@/features/shipment/utils";
import { cn } from "@/utils/cn";
import { formatDate, formatQuantity } from "@/utils/format.utils";
import { getPurchaseOrderDetailsPath } from "@/utils/routes";
import { type FC } from "react";

const ShipmentRouteCard: FC<{ view: ShipmentView; delay?: number }> = ({
  view,
  delay,
}) => {
  const { shipment, logistics, po, lane, status } = view;
  const intl = lane === "international";
  const moving = status === "in_transit" || status === "customs";
  const awb = shipment.transportMode === "air";

  const common: RecordFact[] = [
    {
      label: "Purchase order",
      value: (
        <TextLink to={getPurchaseOrderDetailsPath(po.id)} viewTransition>
          {po.id}
        </TextLink>
      ),
    },
    { label: "Quantity", value: formatQuantity(shipment.quantity, po.unit) },
    { label: "Packages", value: shipment.packageCount },
    {
      label: intl ? "Forwarder / line" : "Transporter",
      value: shipment.carrier,
    },
    {
      label: intl ? "Booking / tracking" : "LR / docket",
      value: shipment.trackingReference,
    },
    { label: "Transport", value: transportLabel(view) },
  ];

  const specific: RecordFact[] = intl
    ? [
        { label: "Incoterm", value: logistics.incoterm },
        { label: "HS code", value: logistics.hsCode },
        { label: "Port of loading", value: logistics.portOfLoading },
        { label: "Port of discharge", value: logistics.portOfDischarge },
        { label: "Shipping bill", value: logistics.shippingBillNumber },
        {
          label: awb ? "Air waybill (AWB)" : "Bill of lading",
          value: logistics.billOfLading,
        },
        {
          label: awb ? "Flight" : "Vessel / voyage",
          value: logistics.vesselOrFlight,
        },
        ...(awb
          ? []
          : [{ label: "Container", value: logistics.containerNumber }]),
      ]
    : [
        { label: "E-way bill", value: logistics.ewayBillNumber },
        { label: "Vehicle", value: logistics.vehicleNumber },
      ];

  return (
    <RecordSectionCard
      id="shipment-route"
      title="Route & transport"
      description={
        intl
          ? "International freight — cleared through Indian customs."
          : "Domestic movement inside India."
      }
      delay={delay}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border bg-hover/40 p-4">
        <Endpoint
          iso={logistics.originCountry}
          place={logistics.originLocation}
          label="From"
          date={`Dispatch ${formatDate(shipment.plannedDispatchDate)}`}
        />
        <div
          className="relative flex w-16 items-center sm:w-28"
          aria-hidden="true"
        >
          <span className="h-px w-full border-t border-dashed border-muted-text" />
          <span
            className={cn(
              "absolute left-1/2 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface shadow-sm",
              moving && "motion-safe:animate-pulse",
            )}
          >
            <TruckIcon className="size-4 text-foreground" />
          </span>
        </div>
        <Endpoint
          iso={logistics.destinationCountry}
          place={logistics.destinationLocation}
          label="To"
          align="right"
          date={
            status === "delivered" && shipment.deliveredAt
              ? `Received ${formatDate(shipment.deliveredAt)}`
              : `Expected ${formatDate(shipment.expectedArrivalDate)}`
          }
        />
      </div>

      <RecordFacts className="mt-5" items={common} />

      <div className="mt-5 border-t border-border pt-5">
        <h3 className="text-sm font-semibold text-foreground">
          {intl ? "Export & customs" : "Road transport"}
        </h3>
        <RecordFacts className="mt-3" items={specific} />
      </div>

      {shipment.note && (
        <p className="mt-5 rounded-lg bg-hover px-3 py-2 text-sm text-secondary-text">
          Your note: {shipment.note}
        </p>
      )}
    </RecordSectionCard>
  );
};

export default ShipmentRouteCard;

interface EndPointProps {
  iso: string;
  place: string;
  label: string;
  date: string;
  align?: "left" | "right";
}

const Endpoint: FC<EndPointProps> = ({
  iso,
  place,
  label,
  date,
  align = "left",
}) => (
  <div className={cn("min-w-0", align === "right" && "text-right")}>
    <p className="text-xs text-secondary-text">{label}</p>
    <p
      className={cn(
        "mt-1 flex items-center gap-2 font-semibold text-foreground",
        align === "right" && "justify-end",
      )}
    >
      <FlagIcon iso={iso} className="text-lg" />
      <span className="truncate">{countryNameFromIso(iso)}</span>
    </p>
    <p className="mt-0.5 wrap-break-word text-sm text-secondary-text">
      {place}
    </p>
    <p className="mt-1 text-xs text-secondary-text">{date}</p>
  </div>
);
