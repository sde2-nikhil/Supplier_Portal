import RaiseSupportTicketModal from "@/components/modal/supportModal/RaiseSupportTicketModal";
import SupportConversationModal from "@/components/modal/supportModal/SupportConversationModal";
import { SupportTicketModalContext } from "@/context/support-ticket/supportTicketModal-context";
import type { SupportTicketModalOptions } from "@/context/support-ticket/types";
import { supportTicketsService } from "@/features/support/supportTickets.service";
import type { SupportTicket } from "@/features/support/types";
import { useCallback, useState, type FC, type ReactNode } from "react";

interface SupportTicketModalProviderProps {
  children: ReactNode;
}

type ActiveModal =
  | { type: "create"; options: SupportTicketModalOptions }
  | { type: "conversation"; ticket: SupportTicket; onUpdated?: () => void }
  | null;

const SupportTicketModalProvider: FC<SupportTicketModalProviderProps> = ({
  children,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const openSupportTicket = useCallback(
    (options?: SupportTicketModalOptions) => {
      setActiveModal({ type: "create", options: options ?? {} });
    },
    [],
  );

  const openSupportConversation = useCallback(
    (ticket: SupportTicket, onUpdated?: () => void) => {
      setActiveModal({ type: "conversation", ticket, onUpdated });
    },
    [],
  );

  const closeSupportTicket = useCallback(() => {
    setActiveModal(null);
  }, []);

  return (
    <SupportTicketModalContext.Provider
      value={{
        openSupportTicket,
        openSupportConversation,
        closeSupportTicket,
      }}
    >
      {children}

      {activeModal?.type === "create" && (
        <RaiseSupportTicketModal
          open
          {...activeModal.options}
          onClose={closeSupportTicket}
          onSubmit={async (input) => {
            await supportTicketsService.createTicket(input);
            activeModal.options.onCreated?.();
          }}
        />
      )}

      {activeModal?.type === "conversation" && (
        <SupportConversationModal
          key={activeModal.ticket.id}
          ticket={activeModal.ticket}
          onClose={closeSupportTicket}
          onSubmit={async (message) => {
            await supportTicketsService.replyToTicket(
              activeModal.ticket.id,
              message,
            );
            activeModal.onUpdated?.();
          }}
        />
      )}
    </SupportTicketModalContext.Provider>
  );
};

export default SupportTicketModalProvider;
