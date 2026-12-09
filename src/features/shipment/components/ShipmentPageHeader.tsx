import RecordPageHeader from "@/components/record/RecordPageHeader";
import ShipmentLane from "@/features/shipment/components/ShipmentLane";
import ShipmentStatusBadge from "@/features/shipment/components/ShipmentStatusBadge";
import type { ShipmentView } from "@/features/shipment/types";
import { type FC, type ReactNode } from "react";

interface ShipmentPageHeaderProps {
  view: ShipmentView;
  eyebrow: string;
  backTo: string;
  backLabel?: string;
  actions?: ReactNode;
}

const ShipmentPageHeader: FC<ShipmentPageHeaderProps> = ({
  view,
  eyebrow,
  backTo,
  backLabel,
  actions,
}) => (
  <RecordPageHeader
    eyebrow={eyebrow}
    title={view.po.product}
    reference={`${view.id} · ${view.po.id}`}
    backTo={backTo}
    backLabel={backLabel}
    actions={actions}
    meta={
      <>
        <ShipmentStatusBadge status={view.status} />
        <ShipmentLane
          origin={view.logistics.originCountry}
          destination={view.logistics.destinationCountry}
          lane={view.lane}
        />
      </>
    }
  />
);

export default ShipmentPageHeader;
