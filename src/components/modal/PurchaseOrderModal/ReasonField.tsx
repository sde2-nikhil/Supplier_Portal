import type { ReasonFieldProps } from "@/components/modal/PurchaseOrderModal/types";
import TextAreaField from "@/components/ui/TextAreaField";
import { type FC } from "react";

const ReasonField: FC<ReasonFieldProps> = ({ value, onChange }) => {
  return (
    <TextAreaField
      id="order-action-reason"
      label="Reason *"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Explain your request to the ARB buyer"
      maxLength={500}
      rows={4}
      required
      showCount
    />
  );
};

export default ReasonField;
