import type { OrderChangeField } from "@/components/modal/PurchaseOrderModal/types";
import type { FilterOption } from "@/components/ui/FilterSelect";
import type { TransportMode } from "@/features/shipment/types";

export const fieldClassName =
  "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const changeOptions: readonly FilterOption<OrderChangeField>[] = [
  { value: "deliveryDate", label: "Delivery date" },
  { value: "quantity", label: "Quantity" },
  { value: "price", label: "Price" },
  { value: "other", label: "Other" },
];

export const transportOptions: readonly FilterOption<TransportMode>[] = [
  { value: "road", label: "Road" },
  { value: "air", label: "Air" },
  { value: "sea", label: "Sea" },
  { value: "rail", label: "Rail" },
  { value: "other", label: "Other" },
];

export const STATUS_BADGES: Record<
  string,
  {
    label: string;
    tone: "attention" | "info" | "success" | "neutral";
  }
> = {
  awaiting_acceptance: { label: "Awaiting acceptance", tone: "attention" },
  in_progress: { label: "In progress", tone: "info" },
  partially_received: { label: "Partially received", tone: "info" },
  completed: { label: "Completed", tone: "success" },
};
