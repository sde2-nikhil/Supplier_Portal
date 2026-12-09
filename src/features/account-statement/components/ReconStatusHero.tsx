import DownloadButton from "@/components/common/DownloadButton";
import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type {
  ReconPermissions,
  Reconciliation,
} from "@/features/account-statement/types";
import {
  downloadReconSummary,
  formatSigned,
  getReconStatusMeta,
} from "@/features/account-statement/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import {
  getAccountTransactionPath,
  getReconciliationActionPath,
} from "@/utils/routes";
import { type FC } from "react";

interface ReconStatusHeroProps {
  record: Reconciliation;
  permissions: ReconPermissions;
  busy: boolean;
  onWithdraw: () => void;
}

const ReconStatusHero: FC<ReconStatusHeroProps> = ({
  record,
  permissions: p,
  busy,
  onWithdraw,
}) => {
  const meta = getReconStatusMeta(record.status);
  const { status, proposal, resolution, escalation } = record;
  const closed = !p.isOpen;
  const link = (action: Parameters<typeof getReconciliationActionPath>[1]) =>
    getReconciliationActionPath(record.id, action);

  let headline = meta.headline;
  let description = meta.description;
  if (p.deadlinePassed && status === "info_requested") {
    headline = "Your reply is overdue";
    description =
      "ARB finance may close the case without a change. Reply now with what they asked for.";
  } else if (p.deadlinePassed && status === "proposal_sent") {
    headline = "Your answer to the proposal is overdue";
    description =
      "ARB may post the proposal as accepted. Accept or decline it now.";
  } else if (status === "closed_no_change" && p.canEscalate) {
    headline = "ARB found its books correct — you can still escalate";
  } else if (
    status === "closed_no_change" &&
    escalation?.outcome === "rejected"
  ) {
    headline = "The finance controller upheld ARB's ledger";
    description = "This decision is final. No adjustment was posted.";
  } else if (status === "resolved" && escalation?.outcome === "approved") {
    headline = "Escalation approved — adjustment posted";
  }

  return (
    <RecordStatusHero
      tone={p.deadlinePassed ? "danger" : meta.tone}
      headline={headline}
      description={description}
      actions={
        <>
          {p.canWithdraw && (
            <Button variant="secondary" onClick={onWithdraw} disabled={busy}>
              Withdraw
            </Button>
          )}
          {p.canReply && (
            <ButtonLink to={link("reply")} viewTransition className="group">
              Reply
              <Arrow />
            </ButtonLink>
          )}
          {p.canReview && (
            <ButtonLink to={link("review")} viewTransition className="group">
              Review proposal
              <Arrow />
            </ButtonLink>
          )}
          {p.canEscalate && (
            <ButtonLink to={link("escalate")} viewTransition className="group">
              Escalate
              <Arrow />
            </ButtonLink>
          )}
          {resolution?.adjustmentId && (
            <ButtonLink
              to={getAccountTransactionPath(resolution.adjustmentId)}
              variant="secondary"
              viewTransition
            >
              View {resolution.adjustmentId}
            </ButtonLink>
          )}
          {closed && (
            <DownloadButton
              label={status === "confirmed" ? "Confirmation" : "Summary"}
              variant={p.canEscalate ? "secondary" : "primary"}
              onDownload={() => downloadReconSummary(record)}
            />
          )}
        </>
      }
    >
      {(status === "info_requested" || status === "proposal_sent") &&
        record.respondBy && (
          <RecordHeroNote tone={p.deadlinePassed ? "danger" : "default"}>
            {p.deadlinePassed ? "Was due" : "Reply by"}{" "}
            {formatDate(record.respondBy)}
          </RecordHeroNote>
        )}
      {status === "proposal_sent" && proposal && (
        <RecordHeroNote>
          ARB offers {formatSigned(proposal.net, record.currency)} of the{" "}
          {formatSigned(p.difference, record.currency)} you reported
        </RecordHeroNote>
      )}
      {status === "resolved" && resolution && (
        <RecordHeroNote>
          {formatSigned(resolution.net, record.currency)} posted ·{" "}
          {formatIstDateTime(resolution.at)}
          {proposal?.response?.outcome === "deemed" &&
            " · deemed accepted after the deadline"}
        </RecordHeroNote>
      )}
      {status === "closed_no_change" && p.canEscalate && (
        <RecordHeroNote>
          Escalate by {formatDate(p.escalateUntil)}
        </RecordHeroNote>
      )}
      {status === "withdrawn" && record.withdrawReason && (
        <RecordHeroNote tone="lock">{record.withdrawReason}</RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default ReconStatusHero;
