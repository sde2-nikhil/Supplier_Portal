import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  ReturnCase,
  ReturnDemoAction,
  ReturnPermissions,
} from "@/features/returns/types";
import { type FC } from "react";

interface ReturnDemoControlsProps {
  record: ReturnCase;
  permissions: ReturnPermissions;
  busyAction: ReturnDemoAction | null;
  onAction: (action: ReturnDemoAction) => void;
}

const ReturnDemoControls: FC<ReturnDemoControlsProps> = ({
  record,
  permissions: p,
  busyAction,
  onAction,
}) => {
  const { status, capa } = record;
  const capaWaiting = !!capa?.submission && !capa.review;

  const actions: DemoAction<ReturnDemoAction>[] = [
    {
      id: "expire_response",
      label: "Pass response deadline",
      enabled: status === "awaiting_response" && !p.responseOverdue,
    },
    {
      id: "auto_debit",
      label: "Debit full claim",
      enabled: p.responseOverdue,
    },
    {
      id: "uphold_claim",
      label: "Reject dispute",
      enabled: status === "disputed",
    },
    {
      id: "withdraw_claim",
      label: "Accept dispute",
      enabled: status === "disputed",
    },
    {
      id: "approve_credit",
      label: "Approve credit note",
      enabled: status === "under_review",
    },
    {
      id: "reject_credit",
      label: "Return credit note",
      enabled: status === "under_review",
    },
    {
      id: "receive_replacement",
      label: "Receive replacement",
      enabled: status === "replacement_in_transit",
    },
    {
      id: "accept_capa",
      label: "Accept corrective action",
      enabled: capaWaiting,
    },
    { id: "rework_capa", label: "Ask for rework", enabled: capaWaiting },
    {
      id: "accept_reopen",
      label: "Accept reopen",
      enabled: status === "reopened",
    },
    {
      id: "decline_reopen",
      label: "Decline reopen",
      enabled: status === "reopened",
    },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as ARB quality / finance"
      description="Simulates the buyer's side so you can walk the whole return case end to end. Not shown in production."
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default ReturnDemoControls;
