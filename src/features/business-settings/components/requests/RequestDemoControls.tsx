import DemoControlsPanel from "@/components/record/DemoControlsPanel";
import type { DemoAction } from "@/components/record/types";
import type {
  BusinessRequest,
  BusinessRequestDemoAction,
} from "@/features/business-settings/types";
import { type FC } from "react";

interface RequestDemoControlsProps {
  record: BusinessRequest;
  busyAction: BusinessRequestDemoAction | null;
  onAction: (action: BusinessRequestDemoAction) => void;
}

const RequestDemoControls: FC<RequestDemoControlsProps> = ({
  record,
  busyAction,
  onAction,
}) => {
  const inReview = record.status === "under_review";
  const isInvite = record.kind === "invite";
  const isBank = record.kind === "bank";
  const verified = Boolean(record.verifiedAt);

  const actions: DemoAction<BusinessRequestDemoAction>[] = isInvite
    ? [
        { id: "accept_invite", label: "Colleague accepts", enabled: inReview },
        {
          id: "decline_invite",
          label: "Colleague declines",
          enabled: inReview,
        },
        { id: "expire_invite", label: "Let it expire", enabled: inReview },
      ]
    : [
        { id: "request_info", label: "Ask for more info", enabled: inReview },
        {
          id: "verify_bank",
          label: "Verify account (test deposit)",
          enabled: isBank && inReview && !verified,
        },
        {
          id: "fail_bank",
          label: "Test deposit bounces",
          enabled: isBank && inReview && !verified,
        },
        {
          id: "approve",
          label: isBank ? "Finance approves" : "Approve",
          enabled: inReview && (!isBank || verified),
        },
        { id: "reject", label: "Reject", enabled: inReview },
      ];

  return (
    <DemoControlsPanel
      title={isInvite ? "Demo: act as the colleague" : "Demo: act as ARB"}
      description={
        isInvite
          ? "Simulates what the invited person does with the email. Not shown in production."
          : "Simulates the ARB vendor and finance teams so you can walk the request end to end. Not shown in production."
      }
      actions={actions}
      busyAction={busyAction}
      onAction={onAction}
      hideDisabled
    />
  );
};

export default RequestDemoControls;
