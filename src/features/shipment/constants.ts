import type { RecordStatusMeta } from "@/components/record/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  Incoterm,
  ShipmentActionKey,
  ShipmentActor,
  ShipmentFilter,
  ShipmentLane,
  ShipmentLaneFilter,
  ShipmentStage,
  ShipmentStatus,
} from "@/features/shipment/types";

export const BUYER_COUNTRY_ISO = "IN";

export const EWAY_BILL_THRESHOLD_INR = 50_000;

export const SHIPMENT_STAGES: Record<ShipmentLane, readonly ShipmentStage[]> = {
  domestic: ["booked", "picked_up", "out_for_delivery", "delivered"],
  international: [
    "booked",
    "export_cleared",
    "departed",
    "arrived_port",
    "customs_cleared",
    "delivered",
  ],
};

export const STAGE_LABELS: Record<ShipmentStage, string> = {
  booked: "Booked",
  picked_up: "In transit",
  out_for_delivery: "Out for delivery",
  export_cleared: "Export cleared",
  departed: "Departed origin",
  arrived_port: "At destination port",
  customs_cleared: "Import cleared",
  delivered: "Received",
};

export const SUPPLIER_STAGES: readonly ShipmentStage[] = [
  "picked_up",
  "out_for_delivery",
  "export_cleared",
  "departed",
];

export const STAGE_UPDATE_COPY: Partial<
  Record<ShipmentStage, { label: string; description: string }>
> = {
  picked_up: {
    label: "Picked up",
    description: "The carrier collected the goods and they're on the way.",
  },
  out_for_delivery: {
    label: "Out for delivery",
    description: "The truck is on its final leg to the buyer's plant.",
  },
  export_cleared: {
    label: "Export cleared",
    description: "Customs at origin cleared the goods. Shipping bill required.",
  },
  departed: {
    label: "Departed origin",
    description: "The vessel or flight left. B/L or AWB number required.",
  },
};

export const SHIPMENT_STATUS_META: Record<ShipmentStatus, RecordStatusMeta> = {
  booked: {
    label: "Booked",
    tone: "warning",
    headline: "Shipment booked — waiting for pickup",
    description:
      "Confirm the pickup once the carrier collects the goods. You can still cancel at this stage.",
  },
  in_transit: {
    label: "In transit",
    tone: "info",
    headline: "On the way to the buyer",
    description:
      "Keep the buyer posted with tracking updates. Report a delay as soon as you know about one.",
  },
  customs: {
    label: "In customs",
    tone: "warning",
    headline: "Clearing import customs",
    description:
      "The buyer's customs broker is clearing the goods. You'll be asked if documents are missing.",
  },
  action_needed: {
    label: "Action needed",
    tone: "danger",
    headline: "Customs needs more information",
    description:
      "The goods are held until you send what customs asked for. Reply quickly to avoid demurrage.",
  },
  delivered: {
    label: "Received",
    tone: "success",
    headline: "Delivered and received",
    description:
      "The buyer's stores confirmed receipt. Quality check and the GRN follow on the purchase order.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral",
    headline: "This shipment was cancelled",
    description:
      "The quantity went back to the purchase order, so you can ship it again.",
  },
};

export const SHIPMENT_FILTER_OPTIONS: readonly FilterOption<ShipmentFilter>[] =
  [
    { value: "all", label: "All statuses" },
    { value: "action_needed", label: "Action needed" },
    { value: "booked", label: "Booked" },
    { value: "in_transit", label: "In transit" },
    { value: "customs", label: "In customs" },
    { value: "delivered", label: "Received" },
    { value: "cancelled", label: "Cancelled" },
  ];

export const SHIPMENT_LANE_OPTIONS: readonly FilterOption<ShipmentLaneFilter>[] =
  [
    { value: "all", label: "All lanes" },
    { value: "domestic", label: "Domestic" },
    { value: "international", label: "International" },
  ];

export const LANE_LABELS: Record<ShipmentLane, string> = {
  domestic: "Domestic",
  international: "International",
};

export const INCOTERM_OPTIONS: readonly FilterOption<Incoterm>[] = [
  { value: "EXW", label: "EXW — Ex works" },
  { value: "FCA", label: "FCA — Free carrier" },
  { value: "FOB", label: "FOB — Free on board" },
  { value: "CIF", label: "CIF — Cost, insurance & freight" },
  { value: "DAP", label: "DAP — Delivered at place" },
  { value: "DDP", label: "DDP — Delivered duty paid" },
];

export const SHIPMENT_ACTOR_LABELS: Record<ShipmentActor, string> = {
  supplier: "You",
  buyer: "Buyer",
  carrier: "Carrier",
  customs: "Customs",
  system: "System",
};

export const SHIPMENT_ACTION_TITLES: Record<ShipmentActionKey, string> = {
  update: "Post a tracking update",
  delay: "Report a delay",
  customs: "Reply to customs",
};

export const SHIPMENT_ACTION_KEYS = Object.keys(
  SHIPMENT_ACTION_TITLES,
) as readonly ShipmentActionKey[];

export const SHIPMENT_LIMITS = {
  minReason: 10,
  maxReason: 500,
  maxLocation: 120,
  maxReference: 40,
  maxNote: 500,
} as const;

export const TRANSIT_HINT_DAYS: Record<ShipmentLane, Record<string, number>> = {
  domestic: { road: 4, rail: 6, air: 2, sea: 10, other: 5 },
  international: { road: 12, rail: 20, air: 6, sea: 28, other: 21 },
};

export const ERROR_MESSAGE =
  "We couldn't load your purchase orders. Check your connection and try again.";

export const ERROR_MESSAGE_SHIPMENT =
  "We couldn't load shipments. Check your connection and try again.";
