import {
  poStore,
  purchaseOrdersService,
} from "@/features/purchase-order/purchaseOrders.service";
import type {
  PoShipment,
  PoStatus,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  createPoActivity,
  getPoPermissions,
} from "@/features/purchase-order/utils";
import {
  BUYER_COUNTRY_ISO,
  SHIPMENT_LIMITS,
  STAGE_LABELS,
  STAGE_UPDATE_COPY,
} from "@/features/shipment/constants";
import type {
  CreateShipmentValues,
  CustomsResponseValues,
  ReportDelayValues,
  ShipmentDemoAction,
  ShipmentLogistics,
  ShipmentOrderOption,
  ShipmentView,
  TrackingUpdateValues,
} from "@/features/shipment/types";
import {
  countryIsoFromName,
  createShipmentEvent,
  getLane,
  getNextSupplierStage,
  sortShipments,
  toShipmentView,
  validateCreateShipment,
  validateCustomsResponse,
  validateDelay,
  validateTrackingUpdate,
} from "@/features/shipment/utils";
import { FULFILMENT_STATUSES } from "@/features/purchase-order/constants";
import { formatDate } from "@/utils/format.utils";

const { fail } = poStore;

const firstError = (errors: object) => {
  const message = Object.values(errors).find(Boolean);
  if (message) fail("validation", String(message));
};

export const getShipmentVersion = (view: ShipmentView) =>
  [
    view.shipment.status,
    view.logistics.stage,
    view.logistics.events.length,
    view.shipment.expectedArrivalDate,
  ].join("|");

const locate = (shipmentId: string) => {
  const po = poStore
    .all()
    .find((order) => order.shipments.some((item) => item.id === shipmentId));
  if (!po)
    return fail("not_found", `Shipment ${shipmentId} could not be found.`);
  return toShipmentView(
    po,
    po.shipments.find((item) => item.id === shipmentId)!,
  );
};

const mutate = (
  shipmentId: string,
  expectedVersion: string,
  update: (view: ShipmentView) => {
    shipment: Partial<PoShipment>;
    logistics: Partial<ShipmentLogistics>;
    activity?: { title: string; description?: string };
  },
): ShipmentView => {
  const view = locate(shipmentId);
  if (getShipmentVersion(view) !== expectedVersion)
    fail(
      "stale",
      "This shipment was updated since you opened it. Reload to see the latest version.",
    );

  const change = update(view);
  const saved = poStore.save(view.po.id, (po) => ({
    ...po,
    shipments: po.shipments.map((item) =>
      item.id === shipmentId
        ? {
            ...item,
            ...change.shipment,
            logistics: { ...view.logistics, ...change.logistics },
          }
        : item,
    ),
    activity: change.activity
      ? [
          ...po.activity,
          createPoActivity(
            "supplier",
            change.activity.title,
            change.activity.description,
          ),
        ]
      : po.activity,
  }));
  return toShipmentView(
    saved,
    saved.shipments.find((item) => item.id === shipmentId)!,
  );
};

export const shipmentsService = {
  uploadDocument: purchaseOrdersService.uploadDocument,

  async getShipments(signal?: AbortSignal): Promise<ShipmentView[]> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return orders
      .flatMap((po) => po.shipments.map((item) => toShipmentView(po, item)))
      .sort(sortShipments);
  },

  async getShipment(id: string, signal?: AbortSignal): Promise<ShipmentView> {
    await poStore.wait(undefined, 450, signal);
    return locate(id);
  },

  async getOrderOptions(signal?: AbortSignal): Promise<ShipmentOrderOption[]> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);
    return orders
      .filter((po) => FULFILMENT_STATUSES.includes(po.status))
      .map((po) => ({ po, permissions: getPoPermissions(po) }));
  },

  async createShipment(
    values: CreateShipmentValues,
    expected: PoStatus,
  ): Promise<ShipmentView> {
    const po: PurchaseOrderItem = poStore.get(values.purchaseOrderId);
    const permissions = getPoPermissions(po);
    firstError(
      validateCreateShipment(values, po, permissions.quantities.remaining),
    );

    const origin = countryIsoFromName(values.originCountry)!;
    const lane = getLane(origin, BUYER_COUNTRY_ISO);
    const intl = lane === "international";
    const clean = (value: string) => value.trim() || undefined;

    const logistics: ShipmentLogistics = {
      originCountry: origin,
      destinationCountry: BUYER_COUNTRY_ISO,
      originLocation: values.originLocation.trim(),
      destinationLocation: values.destinationLocation.trim(),
      stage: "booked",
      ewayBillNumber: intl
        ? undefined
        : clean(values.ewayBillNumber.replace(/\s/g, "")),
      vehicleNumber: intl
        ? undefined
        : clean(values.vehicleNumber.toUpperCase()),
      incoterm: intl ? values.incoterm : undefined,
      portOfLoading: intl ? clean(values.portOfLoading) : undefined,
      portOfDischarge: intl ? clean(values.portOfDischarge) : undefined,
      hsCode: intl ? clean(values.hsCode.replace(/[.\s]/g, "")) : undefined,
      tradeDocuments: intl ? values.tradeDocuments : [],
      delays: [],
      events: [
        createShipmentEvent("supplier", "Shipment booked", {
          description: `Advance shipment notice sent for ${values.quantity} ${po.unit}.`,
          location: values.originLocation.trim(),
          stage: "booked",
        }),
      ],
    };

    const saved = await purchaseOrdersService.createShipment(
      po.id,
      values,
      expected,
      logistics,
    );
    const created = saved.shipments[saved.shipments.length - 1];
    return toShipmentView(saved, created);
  },

  async postUpdate(
    id: string,
    values: TrackingUpdateValues,
    expectedVersion: string,
  ): Promise<ShipmentView> {
    await poStore.wait(undefined, 600);
    return mutate(id, expectedVersion, (view) => {
      firstError(validateTrackingUpdate(values, view));
      const location = values.location.trim();
      const note = values.note.trim() || undefined;
      const tracking = values.trackingReference.trim();

      if (values.stage === "location") {
        return {
          shipment: tracking ? { trackingReference: tracking } : {},
          logistics: {
            events: [
              ...view.logistics.events,
              createShipmentEvent("supplier", "Location update", {
                description: note,
                location,
              }),
            ],
          },
        };
      }

      const next = getNextSupplierStage(view.lane, view.logistics.stage);
      if (next !== values.stage)
        fail(
          "invalid_state",
          `This shipment can't move to "${STAGE_LABELS[values.stage]}" from "${STAGE_LABELS[view.logistics.stage]}".`,
        );

      const title =
        STAGE_UPDATE_COPY[values.stage]?.label ?? STAGE_LABELS[values.stage];
      return {
        shipment: tracking ? { trackingReference: tracking } : {},
        logistics: {
          stage: values.stage,
          shippingBillNumber:
            values.stage === "export_cleared"
              ? values.shippingBillNumber.trim()
              : view.logistics.shippingBillNumber,
          billOfLading:
            values.stage === "departed"
              ? values.billOfLading.trim()
              : view.logistics.billOfLading,
          vesselOrFlight:
            values.stage === "departed"
              ? values.vesselOrFlight.trim()
              : view.logistics.vesselOrFlight,
          containerNumber:
            values.stage === "departed"
              ? values.containerNumber.trim().toUpperCase() || undefined
              : view.logistics.containerNumber,
          events: [
            ...view.logistics.events,
            createShipmentEvent("supplier", title, {
              description: note,
              location,
              stage: values.stage,
            }),
          ],
        },
        activity: {
          title: `Shipment ${title.toLowerCase()}`,
          description: view.id,
        },
      };
    });
  },

  async reportDelay(
    id: string,
    values: ReportDelayValues,
    expectedVersion: string,
  ): Promise<ShipmentView> {
    await poStore.wait(undefined, 600);
    return mutate(id, expectedVersion, (view) => {
      firstError(validateDelay(values, view));
      const reason = values.reason.trim();
      return {
        shipment: { expectedArrivalDate: values.newArrival },
        logistics: {
          delays: [
            ...view.logistics.delays,
            {
              at: new Date().toISOString(),
              previousArrival: view.shipment.expectedArrivalDate,
              newArrival: values.newArrival,
              reason,
            },
          ],
          events: [
            ...view.logistics.events,
            createShipmentEvent("supplier", "Delay reported", {
              description: `New arrival ${formatDate(values.newArrival)} — ${reason}`,
            }),
          ],
        },
        activity: {
          title: "Shipment delayed",
          description: `${view.id} · now arriving ${formatDate(values.newArrival)}`,
        },
      };
    });
  },

  async respondToCustoms(
    id: string,
    values: CustomsResponseValues,
    expectedVersion: string,
  ): Promise<ShipmentView> {
    await poStore.wait(undefined, 700);
    return mutate(id, expectedVersion, (view) => {
      const query = view.logistics.customsQuery;
      if (!query || query.response || query.resolvedAt)
        fail(
          "invalid_state",
          "There is no open customs query on this shipment.",
        );
      firstError(validateCustomsResponse(values));
      return {
        shipment: {},
        logistics: {
          customsQuery: {
            ...query!,
            response: {
              note: values.note.trim(),
              documents: values.documents,
              at: new Date().toISOString(),
            },
          },
          events: [
            ...view.logistics.events,
            createShipmentEvent("supplier", "Replied to customs", {
              description: `${values.documents.length} document${values.documents.length === 1 ? "" : "s"} sent`,
            }),
          ],
        },
        activity: { title: "Customs query answered", description: view.id },
      };
    });
  },

  async cancelShipment(
    id: string,
    reason: string,
    expectedVersion: string,
  ): Promise<ShipmentView> {
    await poStore.wait(undefined, 600);
    return mutate(id, expectedVersion, (view) => {
      if (view.status !== "booked")
        fail(
          "invalid_state",
          "Only shipments that haven't been picked up can be cancelled.",
        );
      const clean = reason.trim();
      if (
        clean.length < SHIPMENT_LIMITS.minReason ||
        clean.length > SHIPMENT_LIMITS.maxReason
      )
        fail("validation", "Give a reason between 10 and 500 characters.");
      return {
        shipment: { status: "cancelled" },
        logistics: {
          cancelReason: clean,
          cancelledAt: new Date().toISOString(),
          events: [
            ...view.logistics.events,
            createShipmentEvent("supplier", "Shipment cancelled", {
              description: clean,
            }),
          ],
        },
        activity: {
          title: "Shipment cancelled",
          description: `${view.id} · ${view.shipment.quantity} ${view.po.unit} back to ship`,
        },
      };
    });
  },

  /** DEMO: what the carrier, customs broker and buyer's stores report. */
  async demoAction(
    id: string,
    action: ShipmentDemoAction,
  ): Promise<ShipmentView> {
    await poStore.wait(undefined, 500);
    const view = locate(id);
    const { logistics } = view;
    const version = getShipmentVersion(view);
    const port = logistics.portOfDischarge ?? "Nhava Sheva";

    const demoMutate = (
      next: Partial<ShipmentLogistics>,
      actor: "carrier" | "customs" | "buyer",
      title: string,
      description?: string,
    ) =>
      mutate(id, version, () => ({
        shipment: {},
        logistics: {
          ...next,
          events: [
            ...logistics.events,
            createShipmentEvent(actor, title, {
              description,
              location: next.stage === "arrived_port" ? port : undefined,
              stage: next.stage,
            }),
          ],
        },
      }));

    switch (action) {
      case "arrive_port":
        if (logistics.stage !== "departed")
          fail("invalid_state", "The shipment hasn't departed yet.");
        return demoMutate(
          { stage: "arrived_port" },
          "carrier",
          "Arrived at destination port",
        );

      case "customs_query":
        if (
          logistics.stage !== "arrived_port" ||
          view.status === "action_needed"
        )
          fail("invalid_state", "Customs can only query goods at the port.");
        return demoMutate(
          {
            customsQuery: {
              raisedAt: new Date().toISOString(),
              message:
                "The declared value on the commercial invoice doesn't match the packing list. Please confirm and resend.",
              requestedDocuments:
                "Corrected commercial invoice and certificate of origin",
            },
          },
          "customs",
          "Customs query raised",
          "Goods on hold until documents are received.",
        );

      case "clear_customs":
        if (
          logistics.stage !== "arrived_port" ||
          view.status === "action_needed"
        )
          fail("invalid_state", "Customs can't clear these goods right now.");
        return demoMutate(
          {
            stage: "customs_cleared",
            customsQuery: logistics.customsQuery && {
              ...logistics.customsQuery,
              resolvedAt: new Date().toISOString(),
            },
          },
          "customs",
          "Import customs cleared",
          "Bill of entry filed and duty paid.",
        );

      case "out_for_delivery":
        if (view.lane !== "domestic" || logistics.stage !== "picked_up")
          fail(
            "invalid_state",
            "Only domestic shipments in transit can go out for delivery.",
          );
        return demoMutate(
          { stage: "out_for_delivery" },
          "carrier",
          "Out for delivery",
        );

      case "receive": {
        const ready =
          view.status === "in_transit" &&
          (view.lane === "domestic"
            ? logistics.stage !== "booked"
            : logistics.stage === "customs_cleared");
        if (!ready)
          fail("invalid_state", "This shipment can't be received yet.");
        const saved = await purchaseOrdersService.demoBuyerAction(
          view.po.id,
          "deliver",
          id,
        );
        return toShipmentView(
          saved,
          saved.shipments.find((item) => item.id === id)!,
        );
      }
    }
  },
};
