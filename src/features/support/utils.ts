import { APP_ROUTES, ROUTES } from "@/constants/routes";
import type { FieldErrors } from "@/features/purchase-order/types";
import {
  SUPPORT_CATEGORY_OPTIONS,
  SUPPORT_FILTER_OPTIONS,
  SUPPORT_LIMITS,
  SUPPORT_PRIORITY_OPTIONS,
  SUPPORT_RATING_OPTIONS,
  SUPPORT_STATUS_META,
  SUPPORT_ACTION_KEYS,
} from "@/features/support/constants";
import type {
  CreateSupportTicketValues,
  SupportActionKey,
  SupportAvailability,
  SupportCloseReason,
  SupportEscalateValues,
  SupportFeedbackValues,
  SupportPermissions,
  SupportRating,
  SupportReopenValues,
  SupportReplyValues,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketFilter,
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/features/support/types";
import type { SupportTicketPreset } from "@/types/routes.utils.types";
import type { UploadedFile } from "@/types/upload.types";
import { DURATION, formatIstDateTime } from "@/utils/deadline.utils";
import { downloadFile, downloadTextFile } from "@/utils/download.utils";
import { formatDate } from "@/utils/format.utils";
import {
  getPurchaseOrderDetailsPath,
  getReconciliationDetailsPath,
  getReturnDetailsPath,
  getRfqDetailsPath,
  getShipmentDetailsPath,
  getSupportTicketPath,
} from "@/utils/routes";

export const categoryLabel = (category: SupportTicketCategory) =>
  SUPPORT_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ??
  "Other";

export const priorityLabel = (priority: SupportTicketPriority) =>
  SUPPORT_PRIORITY_OPTIONS.find((option) => option.value === priority)?.label ??
  "Normal";

export const ratingLabel = (rating: SupportRating) =>
  SUPPORT_RATING_OPTIONS.find((option) => option.value === rating)?.label ??
  rating;

export const closeReasonLabel = (reason: SupportCloseReason | null) =>
  reason === "confirmed"
    ? "You confirmed the fix"
    : reason === "auto_closed"
      ? "Closed automatically"
      : reason === "withdrawn"
        ? "Withdrawn by you"
        : "Closed";

export const getSupportStatusMeta = (status: SupportTicketStatus) =>
  SUPPORT_STATUS_META[status] ?? SUPPORT_STATUS_META.open;

export const isSupportFilter = (
  value: string | null,
): value is SupportTicketFilter =>
  SUPPORT_FILTER_OPTIONS.some((option) => option.value === value);

export const isSupportCategory = (
  value: string | null,
): value is SupportTicketCategory =>
  SUPPORT_CATEGORY_OPTIONS.some((option) => option.value === value);

export const isSupportActionKey = (
  value: string | undefined,
): value is SupportActionKey =>
  value !== undefined &&
  (SUPPORT_ACTION_KEYS as readonly string[]).includes(value);

const hasPassed = (iso: string | null, now: number) =>
  !!iso && new Date(iso).getTime() <= now;

export const getReopenUntil = (record: SupportTicket): string | null =>
  record.resolvedAt
    ? new Date(
        new Date(record.resolvedAt).getTime() +
          SUPPORT_LIMITS.reopenDays * DURATION.DAY,
      ).toISOString()
    : null;

export const getSupportPermissions = (
  record: SupportTicket,
  now: number = Date.now(),
): SupportPermissions => {
  const { status } = record;
  const active = status === "open" || status === "awaiting_reply";
  const reopenUntil = getReopenUntil(record);
  const reopensLeft = Math.max(
    0,
    SUPPORT_LIMITS.maxReopens - record.reopenCount,
  );
  const responseOverdue =
    status === "open" && hasPassed(record.responseDueAt, now);
  const reopenable =
    status === "resolved" ||
    (status === "closed" && record.closeReason !== "withdrawn");

  return {
    canReply: active,
    canWithdraw: active,
    canConfirm: status === "resolved",
    canReopen:
      reopenable &&
      !!reopenUntil &&
      !hasPassed(reopenUntil, now) &&
      reopensLeft > 0,
    canEscalate: responseOverdue && !record.escalation,
    canGiveFeedback:
      status === "closed" &&
      record.closeReason !== "withdrawn" &&
      !!record.resolvedAt &&
      !record.feedback,
    responseOverdue,
    needsAction: status === "awaiting_reply" || status === "resolved",
    reopenUntil,
    reopensLeft,
  };
};

export const getSupportActionAvailability = (
  action: SupportActionKey,
  record: SupportTicket,
  p: SupportPermissions,
): SupportAvailability => {
  if (action === "reopen") {
    if (p.canReopen) return { allowed: true };
    if (record.status === "open" || record.status === "awaiting_reply")
      return {
        allowed: false,
        reason:
          "This ticket is still open — add a message on the ticket instead.",
      };
    if (record.closeReason === "withdrawn")
      return {
        allowed: false,
        reason:
          "Withdrawn tickets can't be reopened. Raise a new ticket instead.",
      };
    if (p.reopensLeft === 0)
      return {
        allowed: false,
        reason: `This ticket has already been reopened ${SUPPORT_LIMITS.maxReopens} times. Raise a follow-up ticket so a fresh team can look at it.`,
      };
    return {
      allowed: false,
      reason: `The reopen window closed on ${formatDate(p.reopenUntil)}. Raise a follow-up ticket instead.`,
    };
  }

  if (p.canEscalate) return { allowed: true };
  if (record.escalation)
    return {
      allowed: false,
      reason: `Already escalated on ${formatIstDateTime(record.escalation.at)}. A team lead is handling it.`,
    };
  if (record.status !== "open")
    return {
      allowed: false,
      reason: "You can escalate only while the ticket is with ARB support.",
    };
  return {
    allowed: false,
    reason: `You can escalate once the response target passes (${formatIstDateTime(record.responseDueAt)}).`,
  };
};

export const SUPPORT_PROGRESS_STEPS = [
  "Raised",
  "With support",
  "Resolved",
  "Closed",
] as const;

export const getSupportProgress = (record: SupportTicket) => {
  if (record.status === "closed" && record.closeReason === "withdrawn")
    return { current: 1, failed: true, label: "Withdrawn" };
  const current: Record<SupportTicketStatus, number> = {
    open: 1,
    awaiting_reply: 1,
    resolved: 2,
    closed: 4,
  };
  return { current: current[record.status], failed: false, label: undefined };
};

export const getSupportNextSteps = (
  record: SupportTicket,
  p: SupportPermissions,
): string[] => {
  switch (record.status) {
    case "awaiting_reply":
      return [
        "Answer ARB's question in the conversation — attach files if they asked for documents.",
        "The ticket goes back to ARB support as soon as you reply.",
        "If you no longer need help, withdraw the ticket.",
      ];
    case "open":
      if (p.responseOverdue)
        return record.escalation
          ? [
              "A team lead has been asked to reply within 4 hours.",
              "Keep adding details here — they reach the same team.",
            ]
          : [
              "ARB support has passed its response target.",
              "Escalate to a team lead — they reply within 4 hours.",
              "You can keep adding details while you wait.",
            ];
      return [
        `${record.assignedTeam} replies by ${formatIstDateTime(record.responseDueAt)}.`,
        "Add more details here at any time — they go straight to the same team.",
        "You'll be notified when they reply or resolve the ticket.",
      ];
    case "resolved":
      return [
        "Check that the fix works for you.",
        "Confirm it's fixed to close the ticket, or reopen it with a reason.",
        `It closes automatically on ${formatDate(record.autoCloseAt)} if you do nothing.`,
      ];
    case "closed": {
      if (record.closeReason === "withdrawn")
        return ["Raise a new ticket if the problem comes back."];
      const steps: string[] = [];
      if (p.canGiveFeedback)
        steps.push("Tell us how we did — it takes 10 seconds.");
      steps.push(
        p.canReopen
          ? `Reopen until ${formatDate(p.reopenUntil)} if the problem comes back.`
          : "Raise a follow-up ticket if you need more help on this topic.",
      );
      return steps;
    }
  }
};

export const matchesSupportSearch = (record: SupportTicket, query: string) =>
  !query ||
  [
    record.id,
    record.subject,
    categoryLabel(record.category),
    record.relatedDocument,
    record.assignedTeam,
  ]
    .map((value) => String(value ?? "").toLocaleLowerCase())
    .join(" ")
    .includes(query);

const RELATED_LINKS: ReadonlyArray<
  readonly [RegExp, (ref: string) => string, SupportTicketCategory]
> = [
  [/^PO-/i, getPurchaseOrderDetailsPath, "order"],
  [/^RFQ-/i, getRfqDetailsPath, "quotation"],
  [/^SHP-/i, getShipmentDetailsPath, "shipment"],
  [/^RET-/i, getReturnDetailsPath, "return"],
  [/^REC-/i, getReconciliationDetailsPath, "account_statement"],
  [
    /^INV-/i,
    (ref) => `${APP_ROUTES.invoices}?q=${encodeURIComponent(ref)}`,
    "invoice",
  ],
  [/^LST-/i, () => APP_ROUTES.catalogue, "catalogue"],
];

export const guessCategoryFromReference = (
  ref: string,
): SupportTicketCategory | null =>
  RELATED_LINKS.find(([pattern]) => pattern.test(ref.trim()))?.[2] ?? null;

export const getRelatedLink = (record: SupportTicket): string | null => {
  if (record.relatedPath) return record.relatedPath;
  const ref = record.relatedDocument?.trim();
  if (!ref) return null;
  const match = RELATED_LINKS.find(([pattern]) => pattern.test(ref));
  return match ? match[1](ref) : null;
};

export const toSafeAppPath = (value: string | null | undefined) => {
  const path = value?.trim();
  if (!path) return null;
  if (path !== ROUTES.app && !path.startsWith(`${ROUTES.app}/`)) return null;
  if (path.includes("//") || path.includes("\\") || path.includes("://"))
    return null;
  return path;
};

export interface SupportOrigin {
  backTo: string;
  backLabel: string;
  eyebrow: string;
  relatedPath: string | null;
}

export const getSupportOrigin = (
  from: string | null,
  ref: string,
): SupportOrigin => {
  const path = toSafeAppPath(from);
  const pathname = path?.split(/[?#]/)[0] ?? "";

  if (!path || pathname === APP_ROUTES.support)
    return {
      backTo: APP_ROUTES.support,
      backLabel: "Back to support tickets",
      eyebrow: "We're here to help",
      relatedPath: null,
    };
  if (pathname.startsWith(`${APP_ROUTES.support}/`))
    return {
      backTo: path,
      backLabel: "Back to ticket",
      eyebrow: "Follow-up ticket",
      relatedPath: null,
    };
  if (
    pathname === APP_ROUTES.help ||
    pathname.startsWith(`${APP_ROUTES.help}/`)
  )
    return {
      backTo: path,
      backLabel: pathname.startsWith(`${APP_ROUTES.help}/articles/`)
        ? "Back to the guide"
        : "Back to help centre",
      eyebrow: "We're here to help",
      relatedPath: null,
    };
  if (pathname === APP_ROUTES.brandCustomerSupport)
    return {
      backTo: path,
      backLabel: "Back to brand support",
      eyebrow: "Brand customer support",
      relatedPath: null,
    };
  return {
    backTo: path,
    backLabel: ref ? `Back to ${ref}` : "Back",
    eyebrow: "Ask a question",
    relatedPath: ref ? path : null,
  };
};

export const getFollowUpPreset = (
  record: SupportTicket,
): SupportTicketPreset => ({
  category: record.category,
  ref: record.relatedDocument ?? undefined,
  subject: `Follow-up to ${record.id}: ${record.subject}`.slice(
    0,
    SUPPORT_LIMITS.maxSubject,
  ),
  from: getSupportTicketPath(record.id),
});

export const getLatestRequest = (record: SupportTicket) =>
  [...record.messages].reverse().find((message) => message.kind === "request");

const lengthError = (
  value: string,
  min: number,
  max: number,
  what: string,
): string | undefined => {
  const length = value.trim().length;
  if (length < min) return `${what} must be at least ${min} characters.`;
  if (length > max) return `${what} must be ${max} characters or fewer.`;
  return undefined;
};

const strip = <T>(errors: FieldErrors<T>): FieldErrors<T> =>
  Object.fromEntries(
    Object.entries(errors).filter(([, value]) => Boolean(value)),
  ) as FieldErrors<T>;

export const validateCreateTicket = (v: CreateSupportTicketValues) =>
  strip<CreateSupportTicketValues>({
    subject: lengthError(
      v.subject,
      SUPPORT_LIMITS.minSubject,
      SUPPORT_LIMITS.maxSubject,
      "Subject",
    ),
    category: isSupportCategory(v.category) ? undefined : "Choose a category.",
    relatedDocument:
      v.relatedDocument.trim().length > SUPPORT_LIMITS.maxRelated
        ? `Keep the reference under ${SUPPORT_LIMITS.maxRelated} characters.`
        : undefined,
    message: lengthError(
      v.message,
      SUPPORT_LIMITS.minMessage,
      SUPPORT_LIMITS.maxMessage,
      "Message",
    ),
  });

export const validateReply = (v: SupportReplyValues) =>
  strip<SupportReplyValues>({
    message: v.message.trim()
      ? lengthError(v.message, 1, SUPPORT_LIMITS.maxMessage, "Message")
      : "Write a message before sending.",
  });

export const validateReopen = (v: SupportReopenValues) =>
  strip<SupportReopenValues>({
    reason: lengthError(
      v.reason,
      SUPPORT_LIMITS.minReason,
      SUPPORT_LIMITS.maxReason,
      "Reason",
    ),
  });

export const validateEscalate = (v: SupportEscalateValues) =>
  strip<SupportEscalateValues>({
    reason: lengthError(
      v.reason,
      SUPPORT_LIMITS.minReason,
      SUPPORT_LIMITS.maxReason,
      "Reason",
    ),
  });

export const validateFeedback = (v: SupportFeedbackValues) =>
  strip<SupportFeedbackValues>({
    rating: v.rating ? undefined : "Choose a rating.",
    comment:
      v.rating === "not_helpful"
        ? lengthError(
            v.comment,
            SUPPORT_LIMITS.minReason,
            SUPPORT_LIMITS.maxComment,
            "Comment",
          )
        : v.comment.trim().length > SUPPORT_LIMITS.maxComment
          ? `Keep comments under ${SUPPORT_LIMITS.maxComment} characters.`
          : undefined,
  });

export const downloadSupportDocument = (file: UploadedFile) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample attachment "${file.name}".\r\nThe real file is served by the support API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const downloadSupportTranscript = (record: SupportTicket) => {
  const lines = [
    `Support ticket ${record.id}`,
    `Subject: ${record.subject}`,
    `Category: ${categoryLabel(record.category)}`,
    `Priority: ${priorityLabel(record.priority)}`,
    `Related document: ${record.relatedDocument ?? "—"}`,
    `Status: ${getSupportStatusMeta(record.status).label}`,
    `Raised: ${formatIstDateTime(record.createdAt)}`,
    "",
    "Conversation",
    "------------",
    ...[...record.messages]
      .sort((a, b) => a.at.localeCompare(b.at))
      .flatMap((message) => [
        `${message.author} · ${formatIstDateTime(message.at)}`,
        message.text,
        ...message.documents.map((doc) => `  Attachment: ${doc.name}`),
        "",
      ]),
  ];
  return downloadTextFile(lines.join("\r\n"), `${record.id}-transcript.txt`);
};
