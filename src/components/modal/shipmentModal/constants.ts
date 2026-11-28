import type { FilterOption } from "@/components/ui/FilterSelect";
import type {
  ShipmentStatus,
  ShipmentUpdateInput,
} from "@/features/shipment/types";

export const STATUS_PRESENTATION: Record<
  ShipmentStatus,
  { label: string; tone: "info" | "attention" | "success" }
> = {
  in_transit: { label: "In transit", tone: "info" },
  receipt_in_progress: { label: "Receipt in progress", tone: "attention" },
  delivered: { label: "Delivered", tone: "success" },
};

export const STEPS = [
  {
    title: "Shipment submitted",
    detail: "Supplier · packing and dispatch details received",
  },
  {
    title: "Dispatched from origin",
    detail: "Supplier reported · goods handed over",
  },
  {
    title: "In transit",
    detail: "Carrier / supplier update",
  },
  {
    title: "Warehouse arrival",
    detail: "ARB logistics confirmation",
  },
  {
    title: "Receipt & quality review",
    detail: "ARB warehouse · accepted quantities published",
  },
];

export const UPDATE_STATUS_OPTIONS = [
  { value: "in_transit", label: "In transit" },
  { value: "receipt_in_progress", label: "Receipt in progress" },
] as const satisfies readonly FilterOption<ShipmentUpdateInput["status"]>[];
