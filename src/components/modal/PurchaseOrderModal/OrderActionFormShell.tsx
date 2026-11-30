import type { FormShellProps } from "@/components/modal/PurchaseOrderModal/types";
import ModalFormShell from "@/components/modal/ModalFormShell";
import { type FC } from "react";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import { STACK } from "@/components/modal/constants";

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
    className="space-y-0"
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
    <div className={STACK}>
      {isTitle && (
        <p className="text-sm text-secondary-text">
          {order.id} · {order.product || "Product not specified"}
        </p>
      )}

      {children}
    </div>
  </ModalFormShell>
);

export default OrderActionFormShell;
