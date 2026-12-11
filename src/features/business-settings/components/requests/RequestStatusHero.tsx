import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import type { RecordTone } from "@/components/record/types";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import {
  BUSINESS_LIMITS,
  REQUEST_KIND_TAB,
} from "@/features/business-settings/requestConstants";
import type {
  BusinessRequest,
  BusinessRequestPermissions,
} from "@/features/business-settings/types";
import {
  getLatestArbMessage,
  getRequestStatusMeta,
} from "@/features/business-settings/requestUtils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import {
  getBusinessRequestActionPath,
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
  getSettingsTabPath,
  getTeamMemberPath,
} from "@/utils/routes";
import { type FC } from "react";

interface RequestStatusHeroProps {
  record: BusinessRequest;
  permissions: BusinessRequestPermissions;
  busy: boolean;
  onWithdraw: () => void;
  onResend: () => void;
}

const VIEW_LABEL: Record<BusinessRequest["kind"], string> = {
  profile: "View business profile",
  address: "View addresses",
  bank: "View bank accounts",
  invite: "View team",
};

const RequestStatusHero: FC<RequestStatusHeroProps> = ({
  record,
  permissions: p,
  busy,
  onWithdraw,
  onResend,
}) => {
  const meta = getRequestStatusMeta(record);
  const latestQuestion = getLatestArbMessage(record);
  const isInvite = record.kind === "invite";

  let tone: RecordTone = meta.tone;
  let headline = meta.headline;
  let description = meta.description;

  if (p.reviewOverdue) {
    tone = "warning";
    headline = "The review is taking longer than expected";
    description =
      "ARB missed its target date. Raise a support ticket if this is blocking payments or orders.";
  } else if (record.kind === "bank" && record.status === "under_review") {
    headline = record.verifiedAt
      ? "Account verified — waiting for finance approval"
      : "ARB finance is verifying the new account";
    description =
      "Payments keep going to your current account until the new one is approved.";
  } else if (record.status === "rejected" && record.resubmittedAs) {
    description = `You resubmitted this as ${record.resubmittedAs}. Follow the newer request.`;
  }

  return (
    <RecordStatusHero
      tone={tone}
      headline={headline}
      description={description}
      actions={
        <>
          {p.canWithdraw && (
            <Button variant="secondary" onClick={onWithdraw} disabled={busy}>
              {isInvite ? "Cancel invitation" : "Withdraw"}
            </Button>
          )}
          {p.canRespond && (
            <ButtonLink
              to={getBusinessRequestActionPath(record.id, "respond")}
              viewTransition
              className="group"
            >
              Reply to ARB
              <Arrow />
            </ButtonLink>
          )}
          {p.canResubmit && (
            <ButtonLink
              to={getBusinessRequestActionPath(record.id, "resubmit")}
              viewTransition
              className="group"
            >
              Fix and resubmit
              <Arrow />
            </ButtonLink>
          )}
          {record.resubmittedAs && (
            <ButtonLink
              to={getBusinessRequestPath(record.resubmittedAs)}
              variant="secondary"
              viewTransition
            >
              Open {record.resubmittedAs}
            </ButtonLink>
          )}
          {p.canResend && (
            <Button onClick={onResend} disabled={busy}>
              Resend invitation
            </Button>
          )}
          {isInvite &&
            !p.canResend &&
            (record.status === "expired" || record.status === "rejected") && (
              <ButtonLink
                to={getBusinessRequestCreatePath("invite")}
                viewTransition
              >
                New invitation
              </ButtonLink>
            )}
          {record.status === "approved" &&
            (record.kind === "invite" && record.data.memberId ? (
              <ButtonLink
                to={getTeamMemberPath(record.data.memberId)}
                viewTransition
                className="group"
              >
                Manage member
                <Arrow />
              </ButtonLink>
            ) : (
              <ButtonLink
                to={getSettingsTabPath(REQUEST_KIND_TAB[record.kind])}
                viewTransition
                className="group"
              >
                {VIEW_LABEL[record.kind]}
                <Arrow />
              </ButtonLink>
            ))}
        </>
      }
    >
      {record.status === "info_requested" && latestQuestion && (
        <RecordHeroNote>ARB asked: “{latestQuestion.text}”</RecordHeroNote>
      )}
      {record.status === "under_review" && record.reviewDueAt && (
        <RecordHeroNote tone={p.reviewOverdue ? "danger" : "default"}>
          {p.reviewOverdue ? "Decision was due" : "Decision expected by"}{" "}
          {formatDate(record.reviewDueAt)}
        </RecordHeroNote>
      )}
      {isInvite && record.status === "under_review" && (
        <RecordHeroNote>
          Invitation link valid until {formatIstDateTime(record.expiresAt)} ·
          sent {record.sendCount} of {BUSINESS_LIMITS.maxResends} times
        </RecordHeroNote>
      )}
      {record.decisionNote && (
        <RecordHeroNote
          tone={record.status === "rejected" ? "danger" : "default"}
        >
          {record.decisionNote}
        </RecordHeroNote>
      )}
      {!p.isOpen && record.decidedAt && (
        <RecordHeroNote tone="lock">
          {meta.label} · {formatIstDateTime(record.decidedAt)}
        </RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default RequestStatusHero;
