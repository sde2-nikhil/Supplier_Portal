import type {
  CreateSupportTicketInput,
  SupportTicket,
} from "@/features/support/types";
import { SUPPORT_TICKETS_MOCK } from "@/mock/supportTickets.mock";

let tickets = SUPPORT_TICKETS_MOCK.map((ticket) => ({ ...ticket }));

function mockResolve<T>(
  value: T,
  delayMs = 300,
  signal?: AbortSignal,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(value);
    }, delayMs);

    const onAbort = () => {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

const getNextTicketId = () => {
  const lastNumber = tickets.reduce((maximum, ticket) => {
    const number = Number(ticket.id.match(/\d+$/)?.[0]);
    return Number.isSafeInteger(number) ? Math.max(maximum, number) : maximum;
  }, 0);

  return `TKT-${String(lastNumber + 1).padStart(4, "0")}`;
};

export const supportTicketsService = {
  getTickets(signal?: AbortSignal): Promise<SupportTicket[]> {
    const snapshot = tickets.map((ticket) => ({ ...ticket }));
    return mockResolve(snapshot, 700, signal);
  },

  async createTicket(input: CreateSupportTicketInput): Promise<SupportTicket> {
    const subject = input.subject.trim();
    const message = input.message.trim();

    if (!subject || subject.length > 120 || !message || message.length > 2000) {
      throw new Error("Enter a valid subject and message.");
    }

    await mockResolve(undefined);

    const ticket: SupportTicket = {
      id: getNextTicketId(),
      subject,
      category: input.category,
      relatedDocument: input.relatedDocument.trim() || null,
      lastUpdated: new Date().toISOString().slice(0, 10),
      status: "open",
      message,
      attachmentName: input.attachment?.name,
    };

    tickets = [ticket, ...tickets];
    return { ...ticket };
  },

  async replyToTicket(ticketId: string, message: string): Promise<void> {
    const cleanMessage = message.trim();

    if (!cleanMessage || cleanMessage.length > 2000) {
      throw new Error("Enter a reply of up to 2,000 characters.");
    }

    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket) {
      throw new Error(
        "This support ticket could not be found. Refresh and try again.",
      );
    }

    await mockResolve(undefined);

    const updatedTicket = {
      ...ticket,
      status: "open" as const,
      lastUpdated: new Date().toISOString().slice(0, 10),
      conversation: [
        ...(ticket.conversation ?? []),
        {
          id: `${ticket.id}-${(ticket.conversation?.length ?? 0) + 1}`,
          author: "You" as const,
          message: cleanMessage,
        },
      ],
    };

    tickets = tickets.map((item) =>
      item.id === ticketId ? updatedTicket : item,
    );
  },
};
