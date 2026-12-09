import DownloadButton from "@/components/common/DownloadButton";
import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type { ReturnCase, ReturnPermissions } from "@/features/returns/types";
import {
  downloadReturnSummary,
  getReturnStatusMeta,
  outcomeLabel,
} from "@/features/returns/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getReturnActionPath } from "@/utils/routes";
import { type FC } from "react";

interface ReturnStatusHeroProps {
  record: ReturnCase;
  permissions: ReturnPermissions;
  busy: boolean;
  onCancel: () => void;
}

const ReturnStatusHero: FC<ReturnStatusHeroProps> = ({
  record,
  permissions: p,
  busy,
  onCancel,
}) => {
  const meta = getReturnStatusMeta(record.status);
  const { status, settlement, creditNote, replacement, dispute, capa } = record;
  const closed = status === "resolved" || status === "withdrawn";
  const link = (action: Parameters<typeof getReturnActionPath>[1]) =>
    getReturnActionPath(record.id, action);

  let headline = meta.headline;
  let description = meta.description;
  if (p.responseOverdue) {
    headline = "Your response is overdue";
    description =
      "The buyer can now debit the full claim. Respond right away to settle on your terms.";
  } else if (status === "resolved" && p.canSubmitCapa) {
    headline = p.capaOverdue
      ? "Settled — corrective action is overdue"
      : "Settled — one step left: corrective action";
    description =
      "Tell ARB quality what caused the problem and how you've stopped it happening again.";
  }

  return (
    <RecordStatusHero
      tone={p.responseOverdue || p.capaOverdue ? "danger" : meta.tone}
      headline={headline}
      description={description}
      actions={
        <>
          {p.canCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={busy}>
              Cancel self-report
            </Button>
          )}
          {p.canDispute && (
            <ButtonLink to={link("dispute")} variant="secondary" viewTransition>
              Dispute
            </ButtonLink>
          )}
          {p.canRespond && (
            <ButtonLink to={link("respond")} viewTransition className="group">
              Respond
              <Arrow />
            </ButtonLink>
          )}
          {p.canShipReplacement && (
            <>
              <ButtonLink
                to={link("credit-note")}
                variant="secondary"
                viewTransition
              >
                Switch to credit note
              </ButtonLink>
              <ButtonLink
                to={link("replacement")}
                viewTransition
                className="group"
              >
                Ship replacement
                <Arrow />
              </ButtonLink>
            </>
          )}
          {status === "correction_required" && (
            <ButtonLink
              to={link("credit-note")}
              viewTransition
              className="group"
            >
              Send new credit note
              <Arrow />
            </ButtonLink>
          )}
          {p.canSubmitCapa && (
            <ButtonLink to={link("capa")} viewTransition className="group">
              {capa?.review?.outcome === "rework"
                ? "Rework corrective action"
                : "Send corrective action"}
              <Arrow />
            </ButtonLink>
          )}
          {closed && (
            <DownloadButton
              label="Case statement"
              variant={p.canSubmitCapa ? "secondary" : "primary"}
              onDownload={() => downloadReturnSummary(record)}
            />
          )}
        </>
      }
    >
      {status === "awaiting_response" && (
        <RecordHeroNote tone={p.responseOverdue ? "danger" : "default"}>
          {p.responseOverdue ? "Was due" : "Respond by"}{" "}
          {formatDate(record.respondBy)} · claim value{" "}
          {formatCurrency(p.claimValue, record.currency)}
        </RecordHeroNote>
      )}
      {status === "awaiting_response" && dispute?.outcome === "upheld" && (
        <RecordHeroNote tone="danger">
          Your dispute was rejected
          {dispute.buyerNote ? `: “${dispute.buyerNote}”` : "."}
        </RecordHeroNote>
      )}
      {status === "correction_required" && creditNote?.rejectionReason && (
        <RecordHeroNote tone="danger">
          Finance said: “{creditNote.rejectionReason}”
        </RecordHeroNote>
      )}
      {status === "under_review" && creditNote && (
        <RecordHeroNote>
          {creditNote.number} for{" "}
          {formatCurrency(creditNote.amount, record.currency)} sent{" "}
          {formatIstDateTime(creditNote.submittedAt)}.
        </RecordHeroNote>
      )}
      {status === "replacement_in_transit" && replacement && (
        <RecordHeroNote>
          {replacement.carrier} · {replacement.trackingReference} · expected{" "}
          {formatDate(replacement.expectedArrivalDate)}
        </RecordHeroNote>
      )}
      {closed && settlement && (
        <RecordHeroNote tone={status === "withdrawn" ? "lock" : "default"}>
          {outcomeLabel(settlement.outcome)}
          {settlement.amount !== undefined &&
            ` · ${formatCurrency(settlement.amount, record.currency)}`}
          {settlement.reference && ` · ${settlement.reference}`} ·{" "}
          {formatIstDateTime(settlement.at)}
        </RecordHeroNote>
      )}
      {status === "withdrawn" && record.cancelReason && (
        <RecordHeroNote tone="lock">{record.cancelReason}</RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default ReturnStatusHero;
