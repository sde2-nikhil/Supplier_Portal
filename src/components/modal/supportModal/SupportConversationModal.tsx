import { STACK } from "@/components/modal/constants";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import ModalRecordHeader from "@/components/modal/ModalRecordHeader";
import {
  CATEGORY_OPTIONS,
  SUPPORT_STATUS_PRESENTATION,
} from "@/components/modal/supportModal/constants";
import type { SupportConversationModalProps } from "@/components/modal/supportModal/types";
import { SendIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import { cn } from "@/utils/cn";
import { useId, useState, type FC, type SyntheticEvent } from "react";

const SupportConversationModal: FC<SupportConversationModalProps> = ({
  ticket,
  onClose,
  onSubmit,
}) => {
  const formId = useId();
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const status = SUPPORT_STATUS_PRESENTATION[ticket.status];
  const category =
    CATEGORY_OPTIONS.find((option) => option.value === ticket.category)
      ?.label ?? "Other";
  const messages =
    ticket.conversation ??
    (ticket.message
      ? [
          {
            id: `${ticket.id}-initial`,
            author: "You" as const,
            message: ticket.message,
          },
        ]
      : []);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const cleanReply = reply.trim();
    if (!cleanReply || cleanReply.length > 2000) {
      setError("Enter a reply of up to 2,000 characters.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await onSubmit(cleanReply);
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Your reply could not be sent. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      ariaLabel="Support conversation"
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title="Support conversation"
        eyebrow="Supplier workspace"
        size="lg"
        onClose={() => {
          if (!busy) onClose();
        }}
        footer={
          <ModalFooterActions
            alignment="right"
            actions={[
              {
                id: "close",
                type: "button",
                variant: "secondary",
                label: "Close",
                disabled: busy,
                onClick: onClose,
              },
              {
                id: "send-reply",
                type: "submit",
                form: formId,
                label:
                  ticket.status === "resolved"
                    ? "Reopen with reply"
                    : "Send reply",
                icon: <SendIcon className="size-4" />,
                disabled: busy,
                loading: busy,
              },
            ]}
          />
        }
      >
        <div className={STACK}>
          <ModalRecordHeader
            title={ticket.id}
            statusLabel={status.label}
            statusTone={status.tone}
          />

          <div className="min-w-0">
            <h3 className="font-semibold text-foreground">{ticket.subject}</h3>
            <p className="mt-1 wrap-break-word text-sm text-secondary-text">
              {category}
              {ticket.relatedDocument ? ` · ${ticket.relatedDocument}` : ""}
            </p>
          </div>

          <div aria-label="Conversation messages" className={STACK}>
            {messages.length === 0 ? (
              <p className="rounded-lg border border-border p-3 text-sm text-secondary-text sm:p-4">
                No messages in this conversation yet.
              </p>
            ) : (
              messages.map((item) => {
                const isSupplier = item.author === "You";
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex",
                      isSupplier ? "justify-end" : "justify-start",
                    )}
                  >
                    <article
                      className={cn(
                        "w-fit max-w-[95%] rounded-lg border p-3 sm:max-w-[85%] sm:p-4",
                        isSupplier
                          ? "border-success-border bg-success-surface"
                          : "border-border bg-background",
                      )}
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {item.author}
                      </p>
                      <p className="mt-1 wrap-break-word text-sm text-secondary-text">
                        {item.message}
                      </p>
                      <p className="mt-2 text-[10px] text-secondary-text">
                        Demo conversation
                      </p>
                    </article>
                  </div>
                );
              })
            )}
          </div>

          <ModalFormShell
            id={formId}
            onSubmit={handleSubmit}
            error={error}
            busy={busy}
            noValidate
            className="space-y-0"
          >
            <TextAreaField
              label="Your reply *"
              value={reply}
              maxLength={2000}
              rows={4}
              disabled={busy}
              placeholder="Write a reply to ARB support"
              onChange={(event) => setReply(event.target.value)}
            />
          </ModalFormShell>
        </div>
      </ModalLayout>
    </Modal>
  );
};

export default SupportConversationModal;
