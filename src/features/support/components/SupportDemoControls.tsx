import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  SupportDemoAction,
  SupportPermissions,
  SupportTicket,
} from "@/features/support/types";
import { type FC } from "react";

interface SupportDemoControlsProps {
  record: SupportTicket;
  permissions: SupportPermissions;
  busyAction: SupportDemoAction | null;
  onAction: (action: SupportDemoAction) => void;
}

const SupportDemoControls: FC<SupportDemoControlsProps> = ({
  record,
  permissions: p,
  busyAction,
  onAction,
}) => {
  const { status } = record;
  const actions: DemoAction<SupportDemoAction>[] = [
    {
      id: "request_info",
      label: "Ask supplier for info",
      enabled: status === "open",
    },
    { id: "post_update", label: "Post an update", enabled: status === "open" },
    {
      id: "breach_target",
      label: "Pass response target",
      enabled: status === "open" && !p.responseOverdue,
    },
    {
      id: "resolve",
      label: "Resolve ticket",
      enabled: status === "open" || status === "awaiting_reply",
    },
    {
      id: "auto_close",
      label: "Auto-close (7 days later)",
      enabled: status === "resolved",
    },
  ];

  return (
    <DemoControlsPanel
      title="Demo: act as ARB support"
      description="Simulates the support team's side so you can walk the ticket end to end. Not shown in production."
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default SupportDemoControls;
