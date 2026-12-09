import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  ReconDemoAction,
  ReconPermissions,
  Reconciliation,
} from "@/features/account-statement/types";
import { type FC } from "react";

interface ReconDemoControlsProps {
  record: Reconciliation;
  permissions: ReconPermissions;
  busyAction: ReconDemoAction | null;
  onAction: (action: ReconDemoAction) => void;
}

const ReconDemoControls: FC<ReconDemoControlsProps> = ({
  record,
  permissions: p,
  busyAction,
  onAction,
}) => {
  const { status } = record;
  const actions: DemoAction<ReconDemoAction>[] = [
    {
      id: "request_info",
      label: "Ask for more info",
      enabled: status === "under_review",
    },
    {
      id: "propose",
      label: "Propose adjustment",
      enabled: status === "under_review",
    },
    {
      id: "close_no_change",
      label: "Close — books correct",
      enabled: status === "under_review" || status === "info_requested",
    },
    {
      id: "pass_deadline",
      label: "Pass reply deadline",
      enabled:
        (status === "info_requested" || status === "proposal_sent") &&
        !p.deadlinePassed,
    },
    {
      id: "deem_accepted",
      label: "Post proposal as accepted",
      enabled: status === "proposal_sent" && p.deadlinePassed,
    },
    {
      id: "approve_escalation",
      label: "Controller: approve",
      enabled: status === "escalated",
    },
    {
      id: "reject_escalation",
      label: "Controller: reject",
      enabled: status === "escalated",
    },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as ARB finance"
      description="Simulates ARB's side so you can walk the reconciliation end to end. Not shown in production."
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default ReconDemoControls;
