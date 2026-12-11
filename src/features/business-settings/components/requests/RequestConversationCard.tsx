import AttachmentList from "@/components/common/AttachmentList";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import { REQUEST_ACTOR_LABELS } from "@/features/business-settings/requestConstants";
import type { BusinessRequest } from "@/features/business-settings/types";
import { downloadSupportDocument } from "@/features/support/utils";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { type FC, type ReactNode } from "react";

interface RequestConversationCardProps {
  record: BusinessRequest;
  footer?: ReactNode;
  delay?: number;
}

const RequestConversationCard: FC<RequestConversationCardProps> = ({
  record,
  footer,
  delay,
}) => {
  if (record.messages.length === 0 && !footer) return null;

  return (
    <RecordSectionCard
      title="Questions from ARB"
      description="Everything ARB asks and you answer stays with the request."
      delay={delay}
    >
      <ol className="space-y-4" aria-label={`Messages for ${record.id}`}>
        {record.messages.map((message, index) => {
          const mine = message.from === "supplier";
          return (
            <li
              key={message.id}
              style={{ animationDelay: `${index * 50}ms` }}
              className={cn(
                "animate-fade-up flex",
                mine ? "justify-end" : "justify-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl border px-4 py-3 text-sm",
                  mine
                    ? "rounded-br-sm border-primary bg-hover"
                    : "rounded-bl-sm border-info-border bg-info-surface/50",
                )}
              >
                <p className="text-xs text-secondary-text">
                  {mine
                    ? REQUEST_ACTOR_LABELS.supplier
                    : REQUEST_ACTOR_LABELS.arb}{" "}
                  · {formatIstDateTime(message.at)}
                </p>
                <p className="mt-1 whitespace-pre-line wrap-break-word text-foreground">
                  {message.text}
                </p>
                {message.documents.length > 0 && (
                  <AttachmentList
                    className="mt-2"
                    files={message.documents}
                    onDownload={downloadSupportDocument}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {footer && (
        <div className={cn(record.messages.length > 0 && "mt-5")}>{footer}</div>
      )}
    </RecordSectionCard>
  );
};

export default RequestConversationCard;
