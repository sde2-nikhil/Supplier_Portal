import type { FormShellProps } from "@/components/modal/PurchaseOrderModal/types";
import ModalFormShell from "@/components/modal/ModalFormShell";
import { type FC } from "react";
import ModalFooterActions from "@/components/modal/ModalFooterActions";

const OrderActionFormShell: FC<FormShellProps> = ({
  order,
  isTitle = true,
  onBack,
  onSubmit,
  submitting,
  error,
  submitLabel,
  submitDisabled = false,
  submitIcon,
  actionsAlignment = "split",
  children,
}) => (
  <ModalFormShell
    onSubmit={onSubmit}
    error={error}
    busy={submitting}
    footer={
      <ModalFooterActions
        alignment={actionsAlignment}
        actions={[
          {
            id: "back",
            type: "button",
            variant: "secondary",
            label: "Back",
            disabled: submitting,
            onClick: onBack,
          },
          {
            id: "submit",
            type: "submit",
            label: submitLabel,
            icon: submitIcon,
            loading: submitting,
            disabled: submitDisabled,
          },
        ]}
      />
    }
  >
    {isTitle && (
      <p className="text-sm text-secondary-text">
        {order.id} · {order.product || "Product not specified"}
      </p>
    )}

    <div className="space-y-4">{children}</div>
  </ModalFormShell>
);

export default OrderActionFormShell;
