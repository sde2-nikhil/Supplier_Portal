import { purchaseOrdersService } from "@/features/purchase-order/purchaseOrders.service";
import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type {
  CreateShipmentInput,
  Shipment,
  ShipmentOrderOption,
  ShipmentUpdateInput,
} from "@/features/shipment/types";
import { SHIPMENTS_MOCK } from "@/mock/shipments.mock";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";

let shipmentRecords = SHIPMENTS_MOCK.map((shipment) => ({ ...shipment }));

function delay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), ms);
  });
}

function availableForOrder(
  order: PurchaseOrderRow,
  shipments: readonly Shipment[],
): number {
  const dispatchedInShipments = shipments
    .filter(
      (shipment) =>
        shipment.purchaseOrderId === order.id &&
        shipment.status !== "delivered",
    )
    .reduce((total, shipment) => total + shipment.quantity, 0);

  const receivedInShipments = shipments
    .filter(
      (shipment) =>
        shipment.purchaseOrderId === order.id &&
        shipment.status === "delivered",
    )
    .reduce((total, shipment) => total + shipment.quantity, 0);

  const allocated = Math.max(
    Number.isFinite(order.dispatchAllocated)
      ? (order.dispatchAllocated ?? 0)
      : 0,
    dispatchedInShipments,
  );
  const received = Math.max(
    Number.isFinite(order.received) ? (order.received ?? 0) : 0,
    receivedInShipments,
  );

  return Math.max(0, order.quantity - allocated - received);
}

function nextShipmentId(): string {
  const year = new Date().getFullYear();
  const maxNumber = shipmentRecords.reduce((max, shipment) => {
    const number = Number(shipment.id.match(/\d+$/)?.[0]);
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);

  return `SHP-${year}-${String(maxNumber + 1).padStart(4, "0")}`;
}

export const getNextShipmentId = (): string => nextShipmentId();

export const shipmentsService = {
  async getShipments(signal?: AbortSignal): Promise<Shipment[]> {
    if (signal?.aborted) throw signal.reason;

    await delay(undefined, 700);

    if (signal?.aborted) throw signal.reason;
    return shipmentRecords.map((shipment) => ({ ...shipment }));
  },

  async getCreateOrderOptions(
    signal?: AbortSignal,
  ): Promise<ShipmentOrderOption[]> {
    const orders = await purchaseOrdersService.getPurchaseOrders(signal);

    if (signal?.aborted) throw signal.reason;

    return orders
      .filter(
        (order) =>
          order.status.trim().toLowerCase() === "in_progress" &&
          Number.isFinite(order.quantity) &&
          order.quantity > 0,
      )
      .map((order) => ({
        order,
        availableQuantity: availableForOrder(order, shipmentRecords),
      }))
      .filter((option) => option.availableQuantity > 0);
  },

  async createShipment(input: CreateShipmentInput): Promise<Shipment> {
    const orders = await purchaseOrdersService.getPurchaseOrders();
    const order = orders.find(
      (candidate) => candidate.id === input.purchaseOrderId,
    );

    if (!order || order.status.trim().toLowerCase() !== "in_progress") {
      throw new Error("Choose an eligible purchase order.");
    }

    const availableQuantity = availableForOrder(order, shipmentRecords);
    if (availableQuantity <= 0) {
      throw new Error("There is no remaining quantity available to ship.");
    }

    if (
      !Number.isFinite(input.quantity) ||
      input.quantity <= 0 ||
      input.quantity > availableQuantity
    ) {
      throw new Error(
        `Shipment quantity must be greater than zero and no more than ${availableQuantity} ${order.unit}.`,
      );
    }

    if (
      !input.description.trim() ||
      input.description.trim().length > 200 ||
      !input.carrier.trim() ||
      input.carrier.trim().length > 120
    ) {
      throw new Error("Enter a valid shipment description and carrier.");
    }

    if (
      !isValidIsoDate(input.plannedDispatchDate) ||
      input.plannedDispatchDate < getTodayIsoDate() ||
      !isValidIsoDate(input.expectedArrivalDate) ||
      input.expectedArrivalDate < input.plannedDispatchDate
    ) {
      throw new Error("Enter valid dispatch and arrival dates.");
    }

    if (
      !Number.isSafeInteger(input.packageCount) ||
      input.packageCount < 1 ||
      input.trackingReference.trim().length > 100
    ) {
      throw new Error("Check the package count and tracking reference.");
    }

    await delay(undefined);

    const shipment: Shipment = {
      id: nextShipmentId(),
      description: input.description.trim(),
      purchaseOrderId: order.id,
      quantity: input.quantity,
      unit: order.unit,
      expectedArrival: input.expectedArrivalDate,
      status: "in_transit",
      completedSteps: 3,
      plannedDispatchDate: input.plannedDispatchDate,
      transportMode: input.transportMode,
      carrier: input.carrier.trim(),
      trackingReference: input.trackingReference.trim(),
      packageCount: input.packageCount,
      packingDocumentName: input.packingDocumentName,
    };

    shipmentRecords = [shipment, ...shipmentRecords];
    return { ...shipment };
  },

  async updateDispatch(
    shipmentId: string,
    input: ShipmentUpdateInput,
  ): Promise<void> {
    const shipment = shipmentRecords.find((item) => item.id === shipmentId);

    if (!shipment) {
      throw new Error("Shipment not found. Refresh and try again.");
    }

    if (shipment.status !== "in_transit") {
      throw new Error("Only in-transit shipments can be updated.");
    }

    if (
      !input.trackingReference.trim() ||
      input.trackingReference.trim().length > 100 ||
      !isValidIsoDate(input.expectedArrival) ||
      !input.note.trim() ||
      input.note.trim().length > 500
    ) {
      throw new Error(
        "Enter a valid tracking reference, arrival date, and note.",
      );
    }

    await delay(undefined);

    shipmentRecords = shipmentRecords.map((item) =>
      item.id === shipmentId
        ? {
            ...item,
            status: input.status,
            trackingReference: input.trackingReference.trim(),
            expectedArrival: input.expectedArrival,
            lastUpdateNote: input.note.trim(),
            completedSteps: input.status === "receipt_in_progress" ? 4 : 3,
          }
        : item,
    );
  },
};

export const syncShipmentRecord = (shipment: Shipment): void => {
  const exists = shipmentRecords.some((item) => item.id === shipment.id);
  shipmentRecords = exists
    ? shipmentRecords.map((item) =>
        item.id === shipment.id ? { ...shipment } : item,
      )
    : [{ ...shipment }, ...shipmentRecords];
};
