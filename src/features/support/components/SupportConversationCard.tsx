import AttachmentList from "@/components/common/AttachmentList";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Badge from "@/components/ui/Badge";
import type {
  SupportMessageKind,
  SupportTicket,
} from "@/features/support/types";
import { downloadSupportDocument } from "@/features/support/utils";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { getInitials } from "@/utils/format.utils";
import { useMemo, type FC, type ReactNode } from "react";

const KIND_TAGS: Partial<
  Record<
    SupportMessageKind,
    { label: string; tone: "danger" | "success" | "info" | "attention" }
  >
> = {
  request: { label: "Needs your reply", tone: "danger" },
  resolution: { label: "Resolution", tone: "success" },
  reopen: { label: "Reopened", tone: "info" },
  escalation: { label: "Escalated", tone: "attention" },
};

interface SupportConversationCardProps {
  record: SupportTicket;
  footer?: ReactNode;
  delay?: number;
}

const SupportConversationCard: FC<SupportConversationCardProps> = ({
  record,
  footer,
  delay,
}) => {
  const messages = useMemo(
    () => [...record.messages].sort((a, b) => a.at.localeCompare(b.at)),
    [record.messages],
  );
  const pendingRequestId =
    record.status === "awaiting_reply"
      ? [...messages].reverse().find((m) => m.kind === "request")?.id
      : undefined;

  return (
    <RecordSectionCard
      id="support-conversation"
      title="Conversation"
      description={`Everything you and ${record.assignedTeam} said on this ticket.`}
      actions={
        <span className="text-xs text-secondary-text">
          {messages.length} {messages.length === 1 ? "message" : "messages"}
        </span>
      }
      delay={delay}
    >
      {messages.length === 0 ? (
        <p className="text-sm text-secondary-text">No messages yet.</p>
      ) : (
        <ol className="space-y-4" aria-label={`Conversation on ${record.id}`}>
          {messages.map((message, index) => {
            const mine = message.from === "supplier";
            const tag = KIND_TAGS[message.kind];
            const pending = message.id === pendingRequestId;
            return (
              <li
                key={message.id}
                className={cn(
                  "animate-fade-up flex items-end gap-2",
                  mine ? "flex-row-reverse" : "flex-row",
                )}
                style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                    mine ? "inverted" : "bg-info-surface text-info-foreground",
                  )}
                >
                  {mine ? "You" : getInitials(message.author)}
                </span>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl border px-4 py-3 transition-shadow",
                    mine
                      ? "rounded-br-sm border-border bg-hover"
                      : "rounded-bl-sm border-info-border bg-info-surface/50",
                    message.kind === "resolution" &&
                      "border-success-border bg-success-surface/60",
                    pending &&
                      "border-danger-border bg-danger-surface/40 shadow-sm ring-4 ring-danger/10",
                  )}
                >
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary-text">
                    <span className="font-medium text-foreground">
                      {message.author}
                    </span>
                    <time dateTime={message.at}>
                      {formatIstDateTime(message.at)}
                    </time>
                    {tag && <Badge tone={tag.tone}>{tag.label}</Badge>}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line wrap-break-word text-sm text-foreground">
                    {message.text}
                  </p>
                  {message.documents.length > 0 && (
                    <AttachmentList
                      className="mt-3"
                      files={message.documents}
                      onDownload={downloadSupportDocument}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {footer && <div className="mt-6">{footer}</div>}
    </RecordSectionCard>
  );
};

export default SupportConversationCard;
