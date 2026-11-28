import type { PurchaseOrderRow } from "@/features/dashboard/types";
import type { ShipmentNoticeRequest } from "@/features/shipment/types";
import type { ReactNode, SyntheticEvent } from "react";

export type OrderChangeField = "deliveryDate" | "quantity" | "price" | "other";

export interface OrderAcceptance {
  promisedDispatchDate: string;
  expectedArrivalDate: string;
}

export interface OrderChangeRequest {
  field: OrderChangeField;
  proposedValue: string;
  reason: string;
}

export interface OrderActionProps {
  order: PurchaseOrderRow;
  onBack: () => void;
  onSubmit: (
    value: OrderAcceptance | string | OrderChangeRequest,
  ) => void | Promise<void>;
}

export interface FormShellProps {
  order: PurchaseOrderRow;
  title: string;
  isTitle?: boolean;
  onBack: () => void;
  onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  submitting: boolean;
  error: string;
  submitLabel: string;
  children: ReactNode;
  submitDisabled?: boolean;
  submitIcon?: ReactNode;
  actionsAlignment?: "split" | "right";
}

export interface ReasonFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export interface CreateShipmentNoticeFormProps extends Pick<
  OrderActionProps,
  "order" | "onBack"
> {
  availableQuantity: number;
  onSubmit: (shipment: ShipmentNoticeRequest) => void | Promise<void>;
}
