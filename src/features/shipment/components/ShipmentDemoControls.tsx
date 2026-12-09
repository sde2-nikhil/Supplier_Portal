import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  ShipmentDemoAction,
  ShipmentView,
} from "@/features/shipment/types";
import { type FC } from "react";

interface ShipmentDemoControlsProps {
  view: ShipmentView;
  busyAction: ShipmentDemoAction | null;
  onAction: (action: ShipmentDemoAction) => void;
}

const ShipmentDemoControls: FC<ShipmentDemoControlsProps> = ({
  view,
  busyAction,
  onAction,
}) => {
  const { stage } = view.logistics;
  const intl = view.lane === "international";
  const atPort = intl && stage === "arrived_port";

  const actions: DemoAction<ShipmentDemoAction>[] = [
    {
      id: "arrive_port",
      label: "Arrive at port",
      enabled: intl && stage === "departed",
    },
    {
      id: "customs_query",
      label: "Raise customs query",
      enabled:
        atPort &&
        view.status === "customs" &&
        !view.logistics.customsQuery?.response,
    },
    {
      id: "clear_customs",
      label: "Clear customs",
      enabled: atPort && view.status === "customs",
    },
    {
      id: "out_for_delivery",
      label: "Out for delivery",
      enabled: !intl && stage === "picked_up" && view.status === "in_transit",
    },
    {
      id: "receive",
      label: "Receive at plant",
      enabled:
        view.status === "in_transit" &&
        (intl ? stage === "customs_cleared" : stage !== "booked"),
    },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as carrier / customs / stores"
      description="Simulates what happens outside your team so you can walk through the whole shipment. Not shown in production."
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default ShipmentDemoControls;
