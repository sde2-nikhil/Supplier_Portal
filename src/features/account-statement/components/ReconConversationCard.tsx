import AttachmentList from "@/components/common/AttachmentList";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import { RECON_ACTOR_LABELS } from "@/features/account-statement/constants";
import type { Reconciliation } from "@/features/account-statement/types";
import { downloadReconDocument } from "@/features/account-statement/utils";
import type { UploadedFile } from "@/types/upload.types";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC } from "react";

interface Entry {
  id: string;
  at: string;
  mine: boolean;
  author: string;
  title?: string;
  text: string;
  documents: UploadedFile[];
}

interface ReconConversationCardProps {
  record: Reconciliation;
  delay?: number;
}

const ReconConversationCard: FC<ReconConversationCardProps> = ({
  record,
  delay,
}) => {
  const entries: Entry[] = [
    {
      id: "submitted",
      at: record.createdAt,
      mine: true,
      author: RECON_ACTOR_LABELS.supplier,
      title: record.kind === "confirmation" ? "Balance confirmed" : "Reported",
      text:
        record.note ||
        (record.kind === "confirmation"
          ? "Your books agree with ARB's balance for this period."
          : "No summary given."),
      documents: record.documents,
    },
    ...record.messages.map((message) => ({
      id: message.id,
      at: message.at,
      mine: message.from === "supplier",
      author: RECON_ACTOR_LABELS[message.from],
      text: message.text,
      documents: message.documents,
    })),
  ];
  if (record.proposal)
    entries.push({
      id: "proposal",
      at: record.proposal.at,
      mine: false,
      author: RECON_ACTOR_LABELS.finance,
      title: "Proposal",
      text: record.proposal.note,
      documents: [],
    });
  if (record.escalation) {
    entries.push({
      id: "escalation",
      at: record.escalation.at,
      mine: true,
      author: RECON_ACTOR_LABELS.supplier,
      title:
        record.proposal?.response?.outcome === "declined"
          ? "Declined & escalated"
          : "Escalated",
      text: record.escalation.reason,
      documents: record.escalation.documents,
    });
    if (record.escalation.decidedAt && record.escalation.note)
      entries.push({
        id: "escalation-decision",
        at: record.escalation.decidedAt,
        mine: false,
        author: RECON_ACTOR_LABELS.controller,
        title:
          record.escalation.outcome === "approved" ? "Approved" : "Rejected",
        text: record.escalation.note,
        documents: [],
      });
  }
  if (record.closeNote && record.closedAt && !record.escalation?.decidedAt)
    entries.push({
      id: "closed",
      at: record.closedAt,
      mine: false,
      author: RECON_ACTOR_LABELS.finance,
      title: "Closed without a change",
      text: record.closeNote,
      documents: [],
    });

  entries.sort((a, b) => a.at.localeCompare(b.at));

  return (
    <RecordSectionCard
      title="Conversation"
      description="Everything you and ARB finance said on this reconciliation."
      delay={delay}
    >
      <ol className="space-y-4">
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            className={cn(
              "animate-fade-up flex",
              entry.mine ? "justify-end" : "justify-start",
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-2xl border px-4 py-3",
                entry.mine
                  ? "rounded-br-sm border-border bg-hover"
                  : "rounded-bl-sm border-info-border bg-info-surface/50",
              )}
            >
              <p className="text-xs text-secondary-text">
                <span className="font-medium text-foreground">
                  {entry.author}
                </span>
                {entry.title && ` · ${entry.title}`} ·{" "}
                {formatIstDateTime(entry.at)}
              </p>
              <p className="mt-1 wrap-break-word text-sm text-foreground">
                {entry.text}
              </p>
              {entry.documents.length > 0 && (
                <AttachmentList
                  className="mt-2"
                  files={entry.documents}
                  onDownload={(file) => downloadReconDocument(record, file)}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </RecordSectionCard>
  );
};

export default ReconConversationCard;
