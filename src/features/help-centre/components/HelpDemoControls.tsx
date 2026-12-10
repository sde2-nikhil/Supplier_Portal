import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type { HelpDemoAction } from "@/features/help-centre/types";
import { useMemo, type FC } from "react";

interface HelpDemoControlsProps {
  recentCount: number;
  feedbackCount: number;
  onAction: (action: HelpDemoAction) => void;
}

const HelpDemoControls: FC<HelpDemoControlsProps> = ({
  recentCount,
  feedbackCount,
  onAction,
}) => {
  const actions = useMemo<DemoAction<HelpDemoAction>[]>(
    () => [
      { id: "fail_next", label: "Simulate a loading error", enabled: true },
      {
        id: "clear_recent",
        label: `Clear viewing history (${recentCount})`,
        enabled: recentCount > 0,
      },
      {
        id: "reset_feedback",
        label: `Reset my feedback (${feedbackCount})`,
        enabled: feedbackCount > 0,
      },
    ],
    [recentCount, feedbackCount],
  );

  return (
    <DemoControlsPanel
      title="Demo: help centre"
      description="Try the error state, or reset what the portal remembers about you. Not shown in production."
      actions={actions}
      busyAction={null}
      onAction={onAction}
    />
  );
};

export default HelpDemoControls;
