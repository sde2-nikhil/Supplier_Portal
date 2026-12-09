import type { FieldErrors } from "@/features/purchase-order/types";
import type {
  PoPermissions,
  PoShipment,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { TRANSPORT_OPTIONS } from "@/features/purchase-order/constants";
import {
  getPoTotals,
  optionLabel,
  parseInteger,
  validateShipment,
} from "@/features/purchase-order/utils";
import {
  BUYER_COUNTRY_ISO,
  EWAY_BILL_THRESHOLD_INR,
  SHIPMENT_ACTION_KEYS,
  SHIPMENT_FILTER_OPTIONS,
  SHIPMENT_LANE_OPTIONS,
  SHIPMENT_LIMITS,
  SHIPMENT_STAGES,
  SHIPMENT_STATUS_META,
  STAGE_LABELS,
  SUPPLIER_STAGES,
} from "@/features/shipment/constants";
import type {
  CreateShipmentValues,
  CustomsResponseValues,
  ReportDelayValues,
  ShipmentActionKey,
  ShipmentActor,
  ShipmentEvent,
  ShipmentFilter,
  ShipmentLane,
  ShipmentLaneFilter,
  ShipmentLogistics,
  ShipmentPermissions,
  ShipmentStage,
  ShipmentStatus,
  ShipmentView,
  TrackingUpdateValues,
} from "@/features/shipment/types";
import type { UploadedFile } from "@/types/upload.types";
import { COUNTRIES } from "@/utils/countries.utils";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import {
  buildTextDocument,
  downloadFile,
  downloadTextFile,
  sanitizeFileName,
} from "@/utils/download.utils";
import { formatDate, formatQuantity } from "@/utils/format.utils";

const byIso = new Map(COUNTRIES.map((country) => [country.iso, country]));
const byName = new Map(
  COUNTRIES.map((country) => [country.name.toLowerCase(), country]),
);

export const countryIsoFromName = (name: string | undefined): string | null =>
  name ? (byName.get(name.trim().toLowerCase())?.iso ?? null) : null;

export const countryNameFromIso = (iso: string): string =>
  byIso.get(iso.toUpperCase())?.name ?? iso.toUpperCase();

export const getLane = (origin: string, destination: string): ShipmentLane =>
  origin.toUpperCase() === destination.toUpperCase()
    ? "domestic"
    : "international";

let eventSeq = 0;
export const createShipmentEvent = (
  actor: ShipmentActor,
  title: string,
  extra: Partial<Omit<ShipmentEvent, "id" | "actor" | "title">> = {},
): ShipmentEvent => ({
  id: `shp-evt-${Date.now().toString(36)}-${++eventSeq}`,
  at: new Date().toISOString(),
  actor,
  title,
  ...extra,
});

export const normalizeLogistics = (
  po: PurchaseOrderItem,
  shipment: PoShipment,
): ShipmentLogistics => {
  if (shipment.logistics) {
    return shipment.status === "delivered"
      ? { ...shipment.logistics, stage: "delivered" }
      : shipment.logistics;
  }

  const events: ShipmentEvent[] = [
    {
      id: `${shipment.id}-created`,
      at: shipment.createdAt,
      actor: "supplier",
      title: "Shipment notice sent",
      stage: "booked",
    },
  ];
  if (shipment.status === "delivered" && shipment.deliveredAt) {
    events.push({
      id: `${shipment.id}-delivered`,
      at: shipment.deliveredAt,
      actor: "buyer",
      title: "Goods received",
      location: po.deliveryDestination,
      stage: "delivered",
    });
  }

  return {
    originCountry: BUYER_COUNTRY_ISO,
    destinationCountry: BUYER_COUNTRY_ISO,
    originLocation: "Supplier warehouse",
    destinationLocation: po.deliveryDestination,
    stage: shipment.status === "delivered" ? "delivered" : "picked_up",
    tradeDocuments: [],
    delays: [],
    events,
  };
};

export const getShipmentStatus = (
  shipment: PoShipment,
  logistics: ShipmentLogistics,
): ShipmentStatus => {
  if (shipment.status === "cancelled") return "cancelled";
  if (shipment.status === "delivered") return "delivered";
  const query = logistics.customsQuery;
  if (query && !query.resolvedAt && !query.response) return "action_needed";
  if (logistics.stage === "arrived_port") return "customs";
  if (logistics.stage === "booked") return "booked";
  return "in_transit";
};

export const toShipmentView = (
  po: PurchaseOrderItem,
  shipment: PoShipment,
): ShipmentView => {
  const logistics = normalizeLogistics(po, shipment);
  return {
    id: shipment.id,
    po,
    shipment,
    logistics,
    lane: getLane(logistics.originCountry, logistics.destinationCountry),
    status: getShipmentStatus(shipment, logistics),
  };
};

export const getShipmentStatusMeta = (status: ShipmentStatus) =>
  SHIPMENT_STATUS_META[status];

export const isShipmentActionKey = (
  value: string | undefined,
): value is ShipmentActionKey =>
  value !== undefined &&
  (SHIPMENT_ACTION_KEYS as readonly string[]).includes(value);

export const getNextStage = (
  lane: ShipmentLane,
  stage: ShipmentStage,
): ShipmentStage | null => {
  const stages = SHIPMENT_STAGES[lane];
  const index = stages.indexOf(stage);
  return index >= 0 && index < stages.length - 1 ? stages[index + 1] : null;
};

export const getNextSupplierStage = (
  lane: ShipmentLane,
  stage: ShipmentStage,
): ShipmentStage | null => {
  const next = getNextStage(lane, stage);
  return next && SUPPLIER_STAGES.includes(next) ? next : null;
};

const isOpen = (status: ShipmentStatus) =>
  status !== "delivered" && status !== "cancelled";

export const getShipmentPermissions = (
  view: ShipmentView,
  poPermissions: PoPermissions,
  today = getTodayIsoDate(),
): ShipmentPermissions => {
  const { status, logistics, shipment, po, lane } = view;
  const open = isOpen(status);
  const query = logistics.customsQuery;

  let lockedReason: string | undefined;
  if (status === "cancelled")
    lockedReason =
      "This shipment was cancelled. Create a new one from the purchase order if you still need to ship.";
  else if (status === "delivered")
    lockedReason =
      "The buyer has received this shipment, so it can't be changed.";

  return {
    nextSupplierStage: open
      ? getNextSupplierStage(lane, logistics.stage)
      : null,
    canPostUpdate: open,
    canReportDelay: open,
    canCancel: status === "booked",
    canRespondCustoms: !!query && !query.response && !query.resolvedAt,
    arrivalOverdue: open && shipment.expectedArrivalDate < today,
    lateAgainstPo: open && shipment.expectedArrivalDate > po.deliveryDate,
    canInvoice: status === "delivered" && poPermissions.canSubmitInvoice,
    lockedReason,
  };
};

export const getShipmentActionAvailability = (
  action: ShipmentActionKey,
  view: ShipmentView,
  permissions: ShipmentPermissions,
): { allowed: boolean; reason: string } => {
  const allowed = {
    update: permissions.canPostUpdate,
    delay: permissions.canReportDelay,
    customs: permissions.canRespondCustoms,
  }[action];
  if (allowed) return { allowed, reason: "" };

  if (action === "customs") {
    return {
      allowed,
      reason: view.logistics.customsQuery?.response
        ? "You already replied. Customs is reviewing your documents."
        : "Customs hasn't asked for anything on this shipment.",
    };
  }
  return {
    allowed,
    reason:
      permissions.lockedReason ??
      `This isn't available while the shipment is "${getShipmentStatusMeta(view.status).label.toLowerCase()}".`,
  };
};

export const getShipmentProgress = (view: ShipmentView) => {
  const stages = SHIPMENT_STAGES[view.lane];
  const steps = stages.map((stage) => STAGE_LABELS[stage]);
  const index = Math.max(0, stages.indexOf(view.logistics.stage));

  if (view.status === "cancelled")
    return { steps, current: index, failed: true, label: "Cancelled" };
  if (view.status === "action_needed")
    return { steps, current: index + 1, failed: true, label: "Customs hold" };
  if (view.status === "delivered")
    return { steps, current: steps.length, failed: false };
  return { steps, current: index + 1, failed: false };
};

export const getShipmentNextSteps = (
  view: ShipmentView,
  permissions: ShipmentPermissions,
): string[] => {
  const intl = view.lane === "international";
  switch (view.status) {
    case "booked":
      return intl
        ? [
            "Hand the goods to your forwarder and file the shipping bill.",
            "Post “Export cleared” with the shipping bill number.",
            "Post “Departed origin” with the B/L or AWB number when it sails or flies.",
          ]
        : [
            "Hand the goods to the carrier with the e-way bill and challan.",
            "Post “Picked up” so the buyer can plan unloading.",
            "Cancel now if the dispatch won't happen — the quantity returns to the PO.",
          ];
    case "in_transit":
      return [
        permissions.nextSupplierStage
          ? `Post “${STAGE_LABELS[permissions.nextSupplierStage]}” when it happens.`
          : "The buyer's side reports the next milestone.",
        permissions.arrivalOverdue
          ? "The expected arrival has passed — report a delay with a new date."
          : "Report a delay as soon as the arrival date slips.",
        "The buyer's stores confirm receipt, then a quality check follows.",
      ];
    case "customs":
      return [
        "The buyer's customs broker is clearing the goods.",
        "Keep the commercial invoice and certificate of origin handy.",
        "Once cleared, the goods move to the plant for receipt.",
      ];
    case "action_needed":
      return [
        "Read what customs asked for below.",
        "Reply with the documents — the goods stay on hold until you do.",
        "Holds longer than 3 days can attract demurrage charges.",
      ];
    case "delivered":
      return permissions.canInvoice
        ? [
            "The GRN is ready on the purchase order.",
            "Submit your invoice before the invoice deadline.",
          ]
        : [
            "The buyer runs a quality check and issues a GRN.",
            "You'll be asked to invoice once the GRN is ready.",
          ];
    case "cancelled":
      return [
        "No further action is needed on this shipment.",
        "Ship the quantity again from the purchase order if needed.",
      ];
  }
};

const EWAY_BILL_PATTERN = /^\d{12}$/;
const HS_CODE_PATTERN = /^\d{6,10}$/;
const REFERENCE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 /-]{2,39}$/;
const VEHICLE_PATTERN = /^[A-Za-z]{2}\s?\d{1,2}\s?[A-Za-z]{0,3}\s?\d{3,4}$/;

export const needsEwayBill = (
  po: PurchaseOrderItem,
  quantity: number | null,
): boolean =>
  po.currency === "INR" &&
  quantity !== null &&
  quantity > 0 &&
  getPoTotals(po, quantity).total > EWAY_BILL_THRESHOLD_INR;

export const validateCreateShipment = (
  values: CreateShipmentValues,
  po: PurchaseOrderItem | undefined,
  remaining: number,
): FieldErrors<CreateShipmentValues> => {
  if (!po)
    return {
      purchaseOrderId: "Choose the purchase order you're shipping against.",
    };

  const errors: FieldErrors<CreateShipmentValues> = {
    ...validateShipment(values, remaining),
  };
  const originIso = countryIsoFromName(values.originCountry);
  if (!originIso)
    errors.originCountry = "Choose the country the goods ship from.";

  if (values.originLocation.trim().length < 2)
    errors.originLocation = "Enter the dispatch city or warehouse.";
  else if (values.originLocation.trim().length > SHIPMENT_LIMITS.maxLocation)
    errors.originLocation = "Keep it under 120 characters.";
  if (values.destinationLocation.trim().length < 2)
    errors.destinationLocation = "Enter where the goods are delivered.";

  const lane = originIso ? getLane(originIso, BUYER_COUNTRY_ISO) : "domestic";

  if (lane === "domestic") {
    const eway = values.ewayBillNumber.replace(/\s/g, "");
    if (needsEwayBill(po, parseInteger(values.quantity)) && !eway)
      errors.ewayBillNumber = "An e-way bill is required above ₹50,000.";
    else if (eway && !EWAY_BILL_PATTERN.test(eway))
      errors.ewayBillNumber = "E-way bill numbers have 12 digits.";
    if (
      values.vehicleNumber.trim() &&
      !VEHICLE_PATTERN.test(values.vehicleNumber.trim())
    )
      errors.vehicleNumber = "Use the registration format, e.g. MH 12 AB 1234.";
  } else {
    if (!HS_CODE_PATTERN.test(values.hsCode.replace(/[.\s]/g, "")))
      errors.hsCode = "Enter the 6–10 digit HS code.";
    if (values.transportMode === "sea" || values.transportMode === "air") {
      if (values.portOfLoading.trim().length < 2)
        errors.portOfLoading = "Enter the port or airport of loading.";
      if (values.portOfDischarge.trim().length < 2)
        errors.portOfDischarge = "Enter the port or airport of discharge.";
    }
    if (values.tradeDocuments.length === 0)
      errors.tradeDocuments =
        "Attach the commercial invoice (and certificate of origin if you have one).";
  }
  return errors;
};

export const validateTrackingUpdate = (
  values: TrackingUpdateValues,
  view: ShipmentView,
): FieldErrors<TrackingUpdateValues> => {
  const errors: FieldErrors<TrackingUpdateValues> = {};
  if (values.location.trim().length < 2)
    errors.location = "Where are the goods now?";
  else if (values.location.trim().length > SHIPMENT_LIMITS.maxLocation)
    errors.location = "Keep it under 120 characters.";
  if (values.stage === "location" && values.note.trim().length < 3)
    errors.note = "Add a short note about this update.";
  if (values.note.trim().length > SHIPMENT_LIMITS.maxNote)
    errors.note = "Keep the note under 500 characters.";
  if (
    values.trackingReference.trim().length > 0 &&
    !REFERENCE_PATTERN.test(values.trackingReference.trim())
  )
    errors.trackingReference = "Use 3–40 letters, numbers, spaces, / or -.";

  const needs = (value: string) => !REFERENCE_PATTERN.test(value.trim());
  if (values.stage === "export_cleared" && needs(values.shippingBillNumber))
    errors.shippingBillNumber = "Enter the shipping bill number.";
  if (values.stage === "departed") {
    if (needs(values.billOfLading))
      errors.billOfLading =
        view.shipment.transportMode === "air"
          ? "Enter the air waybill (AWB) number."
          : "Enter the bill of lading number.";
    if (values.vesselOrFlight.trim().length < 2)
      errors.vesselOrFlight = "Enter the vessel or flight.";
    if (
      view.shipment.transportMode === "sea" &&
      values.containerNumber.trim() &&
      !/^[A-Za-z]{4}\d{7}$/.test(values.containerNumber.trim())
    )
      errors.containerNumber = "Container numbers look like MSKU1234567.";
  }
  return errors;
};

export const validateDelay = (
  values: ReportDelayValues,
  view: ShipmentView,
  today = getTodayIsoDate(),
): FieldErrors<ReportDelayValues> => {
  const errors: FieldErrors<ReportDelayValues> = {};
  if (!isValidIsoDate(values.newArrival))
    errors.newArrival = "Pick the new expected arrival date.";
  else if (values.newArrival < today)
    errors.newArrival = "The new date can't be in the past.";
  else if (values.newArrival < view.shipment.plannedDispatchDate)
    errors.newArrival = "Arrival can't be before dispatch.";
  else if (values.newArrival === view.shipment.expectedArrivalDate)
    errors.newArrival = "That's already the expected arrival.";

  const reason = values.reason.trim();
  if (reason.length < SHIPMENT_LIMITS.minReason)
    errors.reason = "Tell the buyer why (10+ characters).";
  else if (reason.length > SHIPMENT_LIMITS.maxReason)
    errors.reason = "Keep it under 500 characters.";
  return errors;
};

export const validateCustomsResponse = (
  values: CustomsResponseValues,
): FieldErrors<CustomsResponseValues> => {
  const errors: FieldErrors<CustomsResponseValues> = {};
  const note = values.note.trim();
  if (note.length < SHIPMENT_LIMITS.minReason)
    errors.note = "Explain what you're sending (10+ characters).";
  else if (note.length > SHIPMENT_LIMITS.maxReason)
    errors.note = "Keep it under 500 characters.";
  if (values.documents.length === 0)
    errors.documents = "Attach the documents customs asked for.";
  return errors;
};

const STATUS_PRIORITY: Record<ShipmentStatus, number> = {
  action_needed: 0,
  booked: 1,
  customs: 2,
  in_transit: 3,
  delivered: 4,
  cancelled: 5,
};

export const sortShipments = (a: ShipmentView, b: ShipmentView) =>
  STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] ||
  b.shipment.createdAt.localeCompare(a.shipment.createdAt);

export const matchesShipmentSearch = (view: ShipmentView, query: string) =>
  !query ||
  [
    view.id,
    view.po.id,
    view.po.product,
    view.shipment.carrier,
    view.shipment.trackingReference,
    view.logistics.billOfLading ?? "",
    view.logistics.originLocation,
    countryNameFromIso(view.logistics.originCountry),
  ].some((text) => text.toLocaleLowerCase().includes(query));

export const transportLabel = (view: ShipmentView) =>
  optionLabel(TRANSPORT_OPTIONS, view.shipment.transportMode);

export const downloadShipmentAsn = (view: ShipmentView) => {
  const { po, shipment, logistics } = view;
  const intl = view.lane === "international";
  return downloadTextFile(
    buildTextDocument(`Advance shipment notice ${shipment.id}`, [
      {
        rows: [
          ["Purchase order", po.id],
          ["Product", po.product],
          ["Quantity", formatQuantity(shipment.quantity, po.unit)],
          ["Packages", shipment.packageCount],
          ["Lane", intl ? "International" : "Domestic"],
          [
            "From",
            `${logistics.originLocation}, ${countryNameFromIso(logistics.originCountry)}`,
          ],
          [
            "To",
            `${logistics.destinationLocation}, ${countryNameFromIso(logistics.destinationCountry)}`,
          ],
          ["Transport", transportLabel(view)],
          ["Carrier", shipment.carrier],
          ["Tracking", shipment.trackingReference],
          ["Planned dispatch", formatDate(shipment.plannedDispatchDate)],
          ["Expected arrival", formatDate(shipment.expectedArrivalDate)],
          ["Status", getShipmentStatusMeta(view.status).label],
        ],
      },
      intl
        ? {
            heading: "Export / import",
            rows: [
              ["Incoterm", logistics.incoterm ?? ""],
              ["HS code", logistics.hsCode ?? ""],
              ["Port of loading", logistics.portOfLoading ?? ""],
              ["Port of discharge", logistics.portOfDischarge ?? ""],
              ["Shipping bill", logistics.shippingBillNumber ?? ""],
              ["B/L or AWB", logistics.billOfLading ?? ""],
              ["Vessel / flight", logistics.vesselOrFlight ?? ""],
              ["Container", logistics.containerNumber ?? ""],
            ],
          }
        : {
            heading: "Road transport",
            rows: [
              ["E-way bill", logistics.ewayBillNumber ?? ""],
              ["Vehicle", logistics.vehicleNumber ?? ""],
            ],
          },
      {
        heading: "Tracking history",
        rows: [...logistics.events]
          .sort((a, b) => a.at.localeCompare(b.at))
          .map(
            (event) =>
              [
                formatIstDateTime(event.at),
                [event.title, event.location].filter(Boolean).join(" · "),
              ] as const,
          ),
      },
    ]),
    `${sanitizeFileName(shipment.id)}-asn.txt`,
  );
};

export const downloadShipmentDocument = (
  view: ShipmentView,
  file: UploadedFile,
) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample document "${file.name}" for shipment ${view.id}.\r\nThe real file is served by the shipments API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const isFilter = (value: string | null): value is ShipmentFilter =>
  SHIPMENT_FILTER_OPTIONS.some((option) => option.value === value);

export const isLane = (value: string | null): value is ShipmentLaneFilter =>
  SHIPMENT_LANE_OPTIONS.some((option) => option.value === value);
