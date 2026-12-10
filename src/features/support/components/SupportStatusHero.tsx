import DownloadButton from "@/components/common/DownloadButton";
import Arrow from "@/components/icons/Arrow";
import RecordHeroNote from "@/components/record/RecordHeroNote";
import RecordStatusHero from "@/components/record/RecordStatusHero";
import type { RecordTone } from "@/components/record/types";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import type {
  SupportPermissions,
  SupportTicket,
} from "@/features/support/types";
import {
  closeReasonLabel,
  downloadSupportTranscript,
  getFollowUpPreset,
  getLatestRequest,
  getSupportStatusMeta,
} from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { formatDate } from "@/utils/format.utils";
import { getSupportActionPath, getSupportCreatePath } from "@/utils/routes";
import { type FC } from "react";

interface SupportStatusHeroProps {
  record: SupportTicket;
  permissions: SupportPermissions;
  busy: boolean;
  onReply: () => void;
  onConfirm: () => void;
  onWithdraw: () => void;
}

const SupportStatusHero: FC<SupportStatusHeroProps> = ({
  record,
  permissions: p,
  busy,
  onReply,
  onConfirm,
  onWithdraw,
}) => {
  const meta = getSupportStatusMeta(record.status);
  const withdrawn = record.closeReason === "withdrawn";
  const latestRequest = getLatestRequest(record);

  let tone: RecordTone = meta.tone;
  let headline = meta.headline;
  let description = meta.description;

  if (record.status === "open" && record.escalation) {
    tone = p.responseOverdue ? "warning" : "attention";
    headline = "Escalated — a team lead is on it";
    description =
      "A team lead has been asked to reply within 4 hours. You can keep adding details.";
  } else if (p.responseOverdue) {
    tone = "warning";
    headline = "ARB support is late replying";
    description =
      "The response target has passed. Escalate to a team lead, or keep waiting.";
  } else if (record.status === "closed" && withdrawn) {
    headline = "You withdrew this ticket";
    description =
      "Nothing more is needed. Raise a new ticket if the problem comes back.";
  } else if (
    record.status === "closed" &&
    record.closeReason === "auto_closed"
  ) {
    description =
      "It closed automatically 7 days after it was resolved. Reopen it or raise a follow-up if you still need help.";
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
              Withdraw
            </Button>
          )}
          {p.canEscalate && (
            <ButtonLink
              to={getSupportActionPath(record.id, "escalate")}
              variant="secondary"
              viewTransition
            >
              Escalate
            </ButtonLink>
          )}
          {record.status === "awaiting_reply" && (
            <Button onClick={onReply} disabled={busy} className="group">
              Reply now
              <Arrow />
            </Button>
          )}
          {p.canReopen && (
            <ButtonLink
              to={getSupportActionPath(record.id, "reopen")}
              variant="secondary"
              viewTransition
            >
              Reopen
            </ButtonLink>
          )}
          {p.canConfirm && (
            <Button onClick={onConfirm} disabled={busy}>
              Yes, it's fixed
            </Button>
          )}
          {record.status === "closed" && (
            <>
              <DownloadButton
                label="Transcript"
                variant="secondary"
                onDownload={() => downloadSupportTranscript(record)}
              />
              <ButtonLink
                to={getSupportCreatePath(getFollowUpPreset(record))}
                viewTransition
                className="group"
              >
                Follow-up ticket
                <Arrow />
              </ButtonLink>
            </>
          )}
        </>
      }
    >
      {record.status === "open" && record.responseDueAt && (
        <RecordHeroNote tone={p.responseOverdue ? "danger" : "default"}>
          {p.responseOverdue ? "Reply was due" : "Reply expected by"}{" "}
          {formatIstDateTime(record.responseDueAt)} · {record.assignedTeam}
        </RecordHeroNote>
      )}
      {record.status === "awaiting_reply" && latestRequest && (
        <RecordHeroNote>
          {latestRequest.author} asked: “{latestRequest.text}”
        </RecordHeroNote>
      )}
      {record.status === "resolved" && (
        <RecordHeroNote>
          Closes automatically on {formatDate(record.autoCloseAt)} unless you
          reopen it.
        </RecordHeroNote>
      )}
      {record.status === "closed" && (
        <RecordHeroNote tone="lock">
          {closeReasonLabel(record.closeReason)} ·{" "}
          {formatIstDateTime(record.closedAt)}
          {!withdrawn && !p.canReopen && " · reopen window closed"}
        </RecordHeroNote>
      )}
    </RecordStatusHero>
  );
};

export default SupportStatusHero;
