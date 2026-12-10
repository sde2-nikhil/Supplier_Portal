import {
  PoServiceError,
  poStore,
  type PoErrorCode,
} from "@/features/purchase-order/purchaseOrders.service";
import {
  SUPPORT_ACTOR_LABELS,
  SUPPORT_LIMITS,
  SUPPORT_RESPONSE_TARGET_MS,
  SUPPORT_TEAMS,
} from "@/features/support/constants";
import type {
  CreateSupportTicketValues,
  SupportActor,
  SupportDemoAction,
  SupportEscalateValues,
  SupportFeedbackValues,
  SupportMessage,
  SupportRating,
  SupportReopenValues,
  SupportReplyValues,
  SupportTicket,
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/features/support/types";
import {
  getSupportActionAvailability,
  getSupportPermissions,
  priorityLabel,
  validateCreateTicket,
  validateEscalate,
  validateFeedback,
  validateReopen,
  validateReply,
} from "@/features/support/utils";
import { SUPPORT_TICKETS_MOCK } from "@/mock/supportTickets.mock";
import type { UploadFn } from "@/types/upload.types";
import { DURATION } from "@/utils/deadline.utils";
import { simulateUpload } from "@/utils/upload.utils";

let tickets: SupportTicket[] = structuredClone(SUPPORT_TICKETS_MOCK);
let seq = 0;

const fail = (code: PoErrorCode, message: string): never => {
  throw new PoServiceError(code, message);
};

const nextId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${++seq}`;
const nowIso = () => new Date().toISOString();
const inMs = (ms: number) => new Date(Date.now() + ms).toISOString();
const responseDue = (priority: SupportTicketPriority) =>
  inMs(SUPPORT_RESPONSE_TARGET_MS[priority]);

const find = (id: string): SupportTicket =>
  tickets.find((ticket) => ticket.id === id) ??
  fail("not_found", `Support ticket ${id} could not be found.`);

const assertFresh = (ticket: SupportTicket, revision: number) => {
  if (ticket.revision !== revision)
    fail(
      "stale",
      "This ticket was updated since you opened it. Reload to see the latest messages.",
    );
};

const assertStatus = (
  ticket: SupportTicket,
  allowed: readonly SupportTicketStatus[],
  message = "This step doesn't apply to the ticket any more. Reload to see its latest state.",
) => {
  if (!allowed.includes(ticket.status)) fail("invalid_state", message);
};

const assertValid = (errors: object) => {
  const first = Object.values(errors).find(Boolean);
  if (typeof first === "string") fail("validation", first);
};

const withEvent = (
  ticket: SupportTicket,
  actor: SupportActor,
  title: string,
  description?: string,
  message?: Omit<SupportMessage, "id" | "at">,
): SupportTicket => {
  const at = nowIso();
  return {
    ...ticket,
    activity: [
      ...ticket.activity,
      { id: nextId("act"), at, actor, title, description },
    ],
    messages: message
      ? [...ticket.messages, { ...message, id: nextId("msg"), at }]
      : ticket.messages,
  };
};

const save = (ticket: SupportTicket): SupportTicket => {
  const next = {
    ...ticket,
    revision: ticket.revision + 1,
    lastUpdated: nowIso(),
  };
  tickets = tickets.map((item) => (item.id === next.id ? next : item));
  return structuredClone(next);
};

const fromSupplier = (
  kind: SupportMessage["kind"],
  text: string,
  documents: SupportMessage["documents"] = [],
): Omit<SupportMessage, "id" | "at"> => ({
  from: "supplier",
  author: SUPPORT_ACTOR_LABELS.supplier,
  kind,
  text: text.trim(),
  documents,
});

const getNextTicketId = () => {
  const last = tickets.reduce((max, ticket) => {
    const number = Number(ticket.id.match(/\d+$/)?.[0]);
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);
  return `TKT-${String(last + 1).padStart(4, "0")}`;
};

const DEMO_TEXT = {
  request_info:
    "Thanks for the details. Could you share the document number and a screenshot of what you see?",
  post_update:
    "We're looking into this with the team that owns it and will update you shortly.",
  resolve:
    "This is now fixed on our side. Please check and confirm — or reopen the ticket if it isn't.",
} as const;

export const supportTicketsService = {
  getTickets(signal?: AbortSignal): Promise<SupportTicket[]> {
    const snapshot = structuredClone(tickets).sort((a, b) =>
      b.lastUpdated.localeCompare(a.lastUpdated),
    );
    return poStore.wait(snapshot, 600, signal);
  },

  async getTicket(id: string, signal?: AbortSignal): Promise<SupportTicket> {
    await poStore.wait(undefined, 400, signal);
    return structuredClone(find(id));
  },

  uploadDocument: ((file, handlers) =>
    simulateUpload(file, handlers, "You")) satisfies UploadFn,

  async createTicket(
    values: CreateSupportTicketValues,
    relatedPath: string | null = null,
  ): Promise<SupportTicket> {
    assertValid(validateCreateTicket(values));
    await poStore.wait(undefined, 700);

    const at = nowIso();
    const relatedDocument = values.relatedDocument.trim() || null;
    const team = SUPPORT_TEAMS[values.category];
    const ticket: SupportTicket = {
      id: getNextTicketId(),
      subject: values.subject.trim(),
      category: values.category,
      priority: values.priority,
      relatedDocument,
      relatedPath: relatedDocument ? relatedPath : null,
      status: "open",
      assignedTeam: team,
      createdAt: at,
      lastUpdated: at,
      responseDueAt: responseDue(values.priority),
      resolvedAt: null,
      autoCloseAt: null,
      closedAt: null,
      closeReason: null,
      reopenCount: 0,
      escalation: null,
      feedback: null,
      messages: [
        {
          id: nextId("msg"),
          at,
          ...fromSupplier("message", values.message, values.documents),
        },
      ],
      activity: [
        {
          id: nextId("act"),
          at,
          actor: "supplier",
          title: "Ticket raised",
          description: `${priorityLabel(values.priority)} priority · ${team}`,
        },
      ],
      revision: 1,
    };

    tickets = [ticket, ...tickets];
    return structuredClone(ticket);
  },

  async reply(
    id: string,
    values: SupportReplyValues,
    revision: number,
  ): Promise<SupportTicket> {
    assertValid(validateReply(values));
    await poStore.wait(undefined, 600);
    const ticket = find(id);
    assertFresh(ticket, revision);
    assertStatus(
      ticket,
      ["open", "awaiting_reply"],
      "This ticket is no longer open. Reopen it or raise a follow-up ticket.",
    );
    const answered = ticket.status === "awaiting_reply";
    return save(
      withEvent(
        {
          ...ticket,
          status: "open",
          responseDueAt: answered
            ? responseDue(ticket.priority)
            : (ticket.responseDueAt ?? responseDue(ticket.priority)),
        },
        "supplier",
        answered ? "You answered ARB support" : "You added a message",
        undefined,
        fromSupplier("message", values.message, values.documents),
      ),
    );
  },

  async withdraw(id: string, revision: number): Promise<SupportTicket> {
    await poStore.wait(undefined, 500);
    const ticket = find(id);
    assertFresh(ticket, revision);
    assertStatus(ticket, ["open", "awaiting_reply"]);
    return save(
      withEvent(
        {
          ...ticket,
          status: "closed",
          closeReason: "withdrawn",
          closedAt: nowIso(),
          responseDueAt: null,
        },
        "supplier",
        "You withdrew the ticket",
      ),
    );
  },

  async confirmResolved(id: string, revision: number): Promise<SupportTicket> {
    await poStore.wait(undefined, 500);
    const ticket = find(id);
    assertFresh(ticket, revision);
    assertStatus(ticket, ["resolved"]);
    return save(
      withEvent(
        {
          ...ticket,
          status: "closed",
          closeReason: "confirmed",
          closedAt: nowIso(),
          autoCloseAt: null,
        },
        "supplier",
        "You confirmed the fix",
      ),
    );
  },

  async reopen(
    id: string,
    values: SupportReopenValues,
    revision: number,
  ): Promise<SupportTicket> {
    assertValid(validateReopen(values));
    await poStore.wait(undefined, 600);
    const ticket = find(id);
    assertFresh(ticket, revision);
    const availability = getSupportActionAvailability(
      "reopen",
      ticket,
      getSupportPermissions(ticket),
    );
    if (!availability.allowed) fail("invalid_state", availability.reason);
    return save(
      withEvent(
        {
          ...ticket,
          status: "open",
          reopenCount: ticket.reopenCount + 1,
          responseDueAt: responseDue(ticket.priority),
          autoCloseAt: null,
          closedAt: null,
          closeReason: null,
        },
        "supplier",
        "You reopened the ticket",
        `Reopen ${ticket.reopenCount + 1} of ${SUPPORT_LIMITS.maxReopens}`,
        fromSupplier("reopen", values.reason, values.documents),
      ),
    );
  },

  async escalate(
    id: string,
    values: SupportEscalateValues,
    revision: number,
  ): Promise<SupportTicket> {
    assertValid(validateEscalate(values));
    await poStore.wait(undefined, 600);
    const ticket = find(id);
    assertFresh(ticket, revision);
    const availability = getSupportActionAvailability(
      "escalate",
      ticket,
      getSupportPermissions(ticket),
    );
    if (!availability.allowed) fail("invalid_state", availability.reason);
    return save(
      withEvent(
        {
          ...ticket,
          escalation: { at: nowIso(), reason: values.reason.trim() },
          responseDueAt: inMs(SUPPORT_RESPONSE_TARGET_MS.urgent),
        },
        "supplier",
        "Escalated to a team lead",
        "Team lead replies within 4 hours",
        fromSupplier("escalation", values.reason),
      ),
    );
  },

  async giveFeedback(
    id: string,
    values: SupportFeedbackValues,
    revision: number,
  ): Promise<SupportTicket> {
    assertValid(validateFeedback(values));
    await poStore.wait(undefined, 500);
    const ticket = find(id);
    assertFresh(ticket, revision);
    if (!getSupportPermissions(ticket).canGiveFeedback)
      fail("invalid_state", "Feedback can't be added to this ticket.");
    return save(
      withEvent(
        {
          ...ticket,
          feedback: {
            at: nowIso(),
            rating: values.rating as SupportRating,
            comment: values.comment.trim(),
          },
        },
        "supplier",
        "You rated the support",
      ),
    );
  },

  /** Demo only — simulates ARB support's side of the conversation. */
  async demoAction(
    id: string,
    action: SupportDemoAction,
  ): Promise<SupportTicket> {
    await poStore.wait(undefined, 500);
    const ticket = find(id);
    const fromSupport = (
      kind: SupportMessage["kind"],
      text: string,
    ): Omit<SupportMessage, "id" | "at"> => ({
      from: "support",
      author: ticket.assignedTeam,
      kind,
      text,
      documents: [],
    });

    switch (action) {
      case "request_info":
        assertStatus(ticket, ["open"]);
        return save(
          withEvent(
            { ...ticket, status: "awaiting_reply", responseDueAt: null },
            "support",
            `${ticket.assignedTeam} asked for more information`,
            undefined,
            fromSupport("request", DEMO_TEXT.request_info),
          ),
        );
      case "post_update":
        assertStatus(ticket, ["open"]);
        return save(
          withEvent(
            { ...ticket, responseDueAt: responseDue(ticket.priority) },
            "support",
            `${ticket.assignedTeam} posted an update`,
            undefined,
            fromSupport("update", DEMO_TEXT.post_update),
          ),
        );
      case "resolve":
        assertStatus(ticket, ["open", "awaiting_reply"]);
        return save(
          withEvent(
            {
              ...ticket,
              status: "resolved",
              resolvedAt: nowIso(),
              autoCloseAt: inMs(SUPPORT_LIMITS.autoCloseDays * DURATION.DAY),
              responseDueAt: null,
            },
            "support",
            "Marked resolved",
            undefined,
            fromSupport("resolution", DEMO_TEXT.resolve),
          ),
        );
      case "breach_target":
        assertStatus(ticket, ["open"]);
        return save(
          withEvent(
            { ...ticket, responseDueAt: inMs(-DURATION.MINUTE) },
            "system",
            "Response target passed",
          ),
        );
      case "auto_close":
        assertStatus(ticket, ["resolved"]);
        return save(
          withEvent(
            {
              ...ticket,
              status: "closed",
              closeReason: "auto_closed",
              closedAt: nowIso(),
              autoCloseAt: null,
            },
            "system",
            "Closed automatically",
          ),
        );
      default:
        return fail("validation", "Unknown demo action.");
    }
  },
};
