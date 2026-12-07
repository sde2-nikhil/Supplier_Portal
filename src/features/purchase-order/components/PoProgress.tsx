import RecordProgress from "@/components/record/RecordProgress";
import type {
  PoDisplayStatus,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import {
  getPoProgress,
  PO_PROGRESS_STEPS,
} from "@/features/purchase-order/utils";
import { type FC } from "react";

const PoProgress: FC<{ po: PurchaseOrderItem; status: PoDisplayStatus }> = ({
  po,
  status,
}) => {
  const { current, failed, label } = getPoProgress(po, status);
  return (
    <RecordProgress
      steps={PO_PROGRESS_STEPS}
      current={current}
      failed={failed}
      failedLabel={label}
      ariaLabel="Purchase order progress"
    />
  );
};

export default PoProgress;
