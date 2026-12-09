import type { FieldErrors } from "@/features/purchase-order/types";
import {
  getPoTotals,
  optionLabel,
  parseInteger,
  parseMoney,
} from "@/features/purchase-order/utils";
import {
  CAPA_REASONS,
  DISPOSITION_OPTIONS,
  NO_GOODS_REASONS,
  OUTCOME_LABELS,
  RETURN_ACTION_KEYS,
  RETURN_FILTER_GROUPS,
  RETURN_FILTER_OPTIONS,
  RETURN_LIMITS,
  RETURN_REASON_OPTIONS,
  RETURN_STATUS_META,
} from "@/features/returns/constants";
import type {
  CapaValues,
  CreateReturnValues,
  CreditNoteValues,
  DisputeValues,
  GoodsDisposition,
  ReopenValues,
  ReplacementValues,
  RespondValues,
  ReturnActionKey,
  ReturnActivity,
  ReturnActor,
  ReturnCase,
  ReturnFilter,
  ReturnOrderOption,
  ReturnOutcome,
  ReturnPermissions,
  ReturnReason,
  ReturnStatus,
} from "@/features/returns/types";
import type { RecordStatusMeta } from "@/components/record/types";
import type { UploadedFile } from "@/types/upload.types";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import { formatIstDateTime, isoDateFromToday } from "@/utils/deadline.utils";
import {
  buildTextDocument,
  downloadFile,
  downloadTextFile,
  sanitizeFileName,
} from "@/utils/download.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";

/* ------------------------------------------------------------------ */
/* Basics                                                              */
/* ------------------------------------------------------------------ */

let activitySeq = 0;
export const createReturnActivity = (
  actor: ReturnActor,
  title: string,
  description?: string,
): ReturnActivity => ({
  id: `ret-act-${Date.now().toString(36)}-${++activitySeq}`,
  at: new Date().toISOString(),
  actor,
  title,
  description,
});

const UNKNOWN_META: RecordStatusMeta = {
  label: "Unknown status",
  tone: "neutral",
  headline: "We can't show this case's status",
  description: "Reload the page. If it persists, contact support.",
};

/** Falls back safely if the API sends a status this build doesn't know. */
export const getReturnStatusMeta = (status: ReturnStatus): RecordStatusMeta =>
  RETURN_STATUS_META[status] ?? UNKNOWN_META;

export const reasonLabel = (reason: ReturnReason) =>
  optionLabel(RETURN_REASON_OPTIONS, reason);

export const dispositionLabel = (value: GoodsDisposition | undefined) =>
  value
    ? (DISPOSITION_OPTIONS.find((option) => option.value === value)?.label ??
      value)
    : "—";

export const outcomeLabel = (outcome: ReturnOutcome) =>
  OUTCOME_LABELS[outcome] ?? outcome;

/** Value of the claim incl. tax, in the order's currency. */
export const getClaimValue = (
  record: Pick<ReturnCase, "quantity" | "unitPrice" | "taxRate">,
  quantity = record.quantity,
) => getPoTotals(record, quantity).total;

export const hasGoodsAtBuyer = (reason: ReturnReason) =>
  !NO_GOODS_REASONS.includes(reason);

export const needsCapa = (reason: ReturnReason) =>
  CAPA_REASONS.includes(reason);

const dateOnly = (iso: string) => iso.slice(0, 10);

export const addDays = (isoDate: string, days: number) =>
  isoDateFromToday(days, new Date(`${isoDate}T12:00:00`));

const REOPENABLE: readonly ReturnOutcome[] = [
  "credit_posted",
  "replaced",
  "debit_note",
];

export const isReturnActionKey = (
  value: string | undefined,
): value is ReturnActionKey =>
  value !== undefined &&
  (RETURN_ACTION_KEYS as readonly string[]).includes(value);

export const isReturnFilter = (value: string | null): value is ReturnFilter =>
  RETURN_FILTER_OPTIONS.some((option) => option.value === value);

/* ------------------------------------------------------------------ */
/* Permissions                                                         */
/* ------------------------------------------------------------------ */

export const getReturnPermissions = (
  record: ReturnCase,
  today = getTodayIsoDate(),
): ReturnPermissions => {
  const { status, capa, settlement } = record;
  const awaiting = status === "awaiting_response";

  const capaOpen =
    !!capa && (!capa.submission || capa.review?.outcome === "rework");
  const canSubmitCapa =
    capaOpen && (status === "resolved" || status === "reopened");

  const reopenUntil =
    settlement && REOPENABLE.includes(settlement.outcome)
      ? addDays(dateOnly(settlement.at), RETURN_LIMITS.reopenDays)
      : null;
  const canReopen =
    status === "resolved" &&
    !!reopenUntil &&
    today <= reopenUntil &&
    !record.reopen;

  const canRespond = awaiting;
  const canDispute =
    awaiting &&
    record.raisedBy === "buyer" &&
    record.dispute?.outcome !== "upheld";
  const canSubmitCreditNote =
    status === "correction_required" || status === "replacement_pending";
  const canShipReplacement = status === "replacement_pending";

  let lockedReason: string | undefined;
  if (status === "withdrawn")
    lockedReason =
      settlement?.outcome === "cancelled"
        ? "You cancelled this self-report, so nothing more can be done on it."
        : "The buyer withdrew this claim. Nothing is due on either side.";
  else if (status === "resolved" && !canSubmitCapa && !canReopen)
    lockedReason = "This case is resolved and can no longer be changed.";

  return {
    claimValue: getClaimValue(record),
    responseOverdue: awaiting && record.respondBy < today,
    canRespond,
    canDispute,
    canSubmitCreditNote,
    canShipReplacement,
    canSubmitCapa,
    canReopen,
    canCancel: awaiting && record.raisedBy === "supplier",
    capaOpen,
    capaOverdue: canSubmitCapa && !!capa && capa.dueDate < today,
    reopenUntil,
    needsAction:
      canRespond ||
      status === "correction_required" ||
      canShipReplacement ||
      canSubmitCapa,
    lockedReason,
  };
};

export const getReturnActionAvailability = (
  action: ReturnActionKey,
  record: ReturnCase,
  p: ReturnPermissions,
): { allowed: boolean; reason: string } => {
  const allowed = {
    respond: p.canRespond,
    dispute: p.canDispute,
    "credit-note": p.canSubmitCreditNote,
    replacement: p.canShipReplacement,
    capa: p.canSubmitCapa,
    reopen: p.canReopen,
  }[action];
  if (allowed) return { allowed, reason: "" };

  const fail = (reason: string) => ({ allowed: false, reason });
  const label = getReturnStatusMeta(record.status).label.toLowerCase();

  switch (action) {
    case "dispute":
      if (
        record.raisedBy === "supplier" &&
        record.status === "awaiting_response"
      )
        return fail(
          "You raised this case yourself, so there's nothing to dispute. Cancel it from the case page instead.",
        );
      if (record.dispute?.outcome === "upheld")
        return fail(
          "The buyer already reviewed and upheld your dispute. Settle with a credit note or a replacement.",
        );
      break;
    case "capa":
      if (!record.capa)
        return fail(
          needsCapa(record.reason)
            ? "Corrective action is asked for once the case is resolved."
            : "Corrective action isn't needed for this type of return.",
        );
      if (record.capa.review?.outcome === "accepted")
        return fail("ARB quality already accepted your corrective action.");
      if (record.capa.submission && !record.capa.review)
        return fail("Sent — ARB quality is reviewing your corrective action.");
      break;
    case "reopen":
      if (record.reopen) return fail("A case can only be reopened once.");
      if (record.status === "withdrawn")
        return fail("Closed cases have no settlement to reopen.");
      if (p.reopenUntil && record.status === "resolved")
        return fail(
          `The reopen window closed on ${formatDate(p.reopenUntil)}. Raise a support ticket if you still disagree.`,
        );
      break;
    case "credit-note":
      if (record.status === "under_review")
        return fail("Your credit note is already with ARB finance.");
      break;
  }

  return fail(
    p.lockedReason ?? `This isn't available while the case is "${label}".`,
  );
};

/* ------------------------------------------------------------------ */
/* Progress & guidance                                                 */
/* ------------------------------------------------------------------ */

type Progress = {
  steps: string[];
  current: number;
  failed: boolean;
  label?: string;
};

const DEFAULT_STEPS = ["Raised", "Your response", "Settlement", "Resolved"];
const CREDIT_STEPS = ["Raised", "Credit note", "Finance review", "Credited"];
const REPLACE_STEPS = ["Raised", "Replacement", "In transit", "Received"];
const DISPUTE_STEPS = ["Raised", "Disputed", "Buyer decision", "Closed"];

const pathSteps = (record: ReturnCase): string[] => {
  const { status, settlement } = record;
  if (
    status === "replacement_pending" ||
    status === "replacement_in_transit" ||
    settlement?.outcome === "replaced"
  )
    return REPLACE_STEPS;
  if (
    status === "under_review" ||
    status === "correction_required" ||
    settlement?.outcome === "credit_posted"
  )
    return CREDIT_STEPS;
  if (status === "disputed" || settlement?.outcome === "claim_withdrawn")
    return DISPUTE_STEPS;
  return DEFAULT_STEPS;
};

export const getReturnProgress = (
  record: ReturnCase,
  today = getTodayIsoDate(),
): Progress => {
  const base = pathSteps(record);

  switch (record.status) {
    case "awaiting_response":
      return record.respondBy < today
        ? { steps: base, current: 1, failed: true, label: "Overdue" }
        : { steps: base, current: 1, failed: false };
    case "disputed":
    case "under_review":
    case "replacement_in_transit":
      return { steps: base, current: 2, failed: false };
    case "replacement_pending":
      return { steps: base, current: 1, failed: false };
    case "correction_required":
      return { steps: base, current: 1, failed: true, label: "Fix & resend" };
    case "withdrawn":
      return record.settlement?.outcome === "cancelled"
        ? { steps: base, current: 1, failed: true, label: "Cancelled" }
        : { steps: base, current: base.length, failed: false };
    case "reopened":
    case "resolved": {
      if (!record.capa) {
        return record.status === "reopened"
          ? {
              steps: base,
              current: base.length - 1,
              failed: true,
              label: "Reopened",
            }
          : { steps: base, current: base.length, failed: false };
      }
      const steps = [...base, "Corrective action"];
      const last = steps.length - 1;
      if (record.capa.review?.outcome === "accepted")
        return { steps, current: steps.length, failed: false };
      if (record.capa.review?.outcome === "rework")
        return { steps, current: last, failed: true, label: "Rework" };
      return { steps, current: last, failed: false };
    }
  }
};

export const getReturnNextSteps = (
  record: ReturnCase,
  p: ReturnPermissions,
): string[] => {
  switch (record.status) {
    case "awaiting_response":
      return [
        p.responseOverdue
          ? "Your response is overdue — the buyer may debit the full claim at any time."
          : `Respond by ${formatDate(record.respondBy)}.`,
        "Choose a credit note to refund the value, or ship replacements.",
        record.raisedBy === "buyer"
          ? "Disagree? Dispute it with test reports, photos or delivery proof."
          : "Raised by mistake? Cancel the self-report while it's still open.",
      ];
    case "disputed":
      return [
        "ARB quality reviews your evidence, usually within 3 working days.",
        "If they withdraw the claim, the case closes with nothing due.",
        "If they uphold it, you'll get 3 more days to settle.",
      ];
    case "replacement_pending":
      return [
        `Ship ${formatQuantity(record.quantity, record.unit)} and post the dispatch details.`,
        "Can't ship? Switch to a credit note instead.",
      ];
    case "replacement_in_transit":
      return [
        "The buyer's stores receive and inspect the replacement.",
        "The case resolves once the goods are received.",
      ];
    case "under_review":
      return [
        "ARB finance checks the credit note number, amount and document.",
        "Approved credits are offset against your open invoices.",
      ];
    case "correction_required":
      return [
        "Read what finance flagged on the credit note.",
        "Issue a new credit note with a new number and resend it.",
      ];
    case "reopened":
      return [
        "The buyer reviews your reopen request.",
        "If accepted, finance posts a corrected adjustment.",
      ];
    case "resolved": {
      const steps: string[] = [];
      if (p.canSubmitCapa)
        steps.push(
          p.capaOverdue
            ? "Corrective action is overdue — it affects your supplier quality score."
            : `Send root cause & corrective action by ${formatDate(record.capa!.dueDate)}.`,
        );
      if (record.capa?.submission && !record.capa.review)
        steps.push("ARB quality is reviewing your corrective action.");
      steps.push("Check the adjustment on your account statement.");
      if (p.canReopen)
        steps.push(
          `Something wrong with the settlement? Reopen by ${formatDate(p.reopenUntil)}.`,
        );
      return steps;
    }
    case "withdrawn":
      return ["No further action is needed on this case."];
  }
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const CREDIT_NUMBER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/\-_.]{1,29}$/;
const TRACKING_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 /-]{2,59}$/;

const checkText = (
  value: string,
  min: number,
  max: number,
  tooShort: string,
): string | undefined => {
  const length = value.trim().length;
  if (length < min) return tooShort;
  if (length > max) return `Keep it under ${max} characters.`;
  return undefined;
};

export const validateCreditNote = (
  values: CreditNoteValues,
  record: ReturnCase,
  today = getTodayIsoDate(),
): FieldErrors<CreditNoteValues> => {
  const errors: FieldErrors<CreditNoteValues> = {};
  const number = values.number.trim();
  if (!number) errors.number = "Enter your credit note number.";
  else if (!CREDIT_NUMBER_PATTERN.test(number))
    errors.number =
      "Use 2–30 letters, numbers, / - _ or . (e.g. CN/26-27/031).";
  else if (
    record.rejectedCreditNoteNumbers.some(
      (rejected) => rejected.toLowerCase() === number.toLowerCase(),
    )
  )
    errors.number = `${number} was rejected. Issue a new credit note number.`;

  if (!isValidIsoDate(values.date)) errors.date = "Pick the credit note date.";
  else if (values.date > today)
    errors.date = "The credit note date can't be in the future.";
  else if (values.date < dateOnly(record.raisedAt))
    errors.date = "It can't be dated before the case was raised.";

  const amount = parseMoney(values.amount);
  const max = getClaimValue(record);
  if (amount === null || amount <= 0)
    errors.amount = "Enter the credit amount, e.g. 1250.00.";
  else if (amount > max + 0.005)
    errors.amount = `Can't exceed the claim value of ${formatCurrency(max, record.currency)}.`;

  if (values.documents.length === 0)
    errors.documents = "Attach the signed credit note.";
  if (values.note.trim().length > RETURN_LIMITS.maxNote)
    errors.note = `Keep the note under ${RETURN_LIMITS.maxNote} characters.`;
  return errors;
};

export const validateRespond = (
  values: RespondValues,
  record: ReturnCase,
  today = getTodayIsoDate(),
): FieldErrors<RespondValues> => {
  if (values.resolution === "credit_note")
    return validateCreditNote(values, record, today);
  const errors: FieldErrors<RespondValues> = {};
  if (values.note.trim().length > RETURN_LIMITS.maxNote)
    errors.note = `Keep the note under ${RETURN_LIMITS.maxNote} characters.`;
  return errors;
};

export const validateDispute = (
  values: DisputeValues,
): FieldErrors<DisputeValues> => {
  const errors: FieldErrors<DisputeValues> = {};
  const reason = checkText(
    values.reason,
    RETURN_LIMITS.minDetail,
    RETURN_LIMITS.maxReason,
    "Explain why you disagree (20+ characters).",
  );
  if (reason) errors.reason = reason;
  if (values.documents.length === 0)
    errors.documents =
      "Attach evidence — test reports, photos or proof of delivery.";
  return errors;
};

export const validateReplacement = (
  values: ReplacementValues,
  today = getTodayIsoDate(),
): FieldErrors<ReplacementValues> => {
  const errors: FieldErrors<ReplacementValues> = {};
  const carrier = checkText(
    values.carrier,
    2,
    RETURN_LIMITS.maxCarrier,
    "Enter the carrier or transporter.",
  );
  if (carrier) errors.carrier = carrier;
  if (!TRACKING_PATTERN.test(values.trackingReference.trim()))
    errors.trackingReference =
      "Enter the LR / AWB / tracking number (3–60 letters or numbers).";

  if (!isValidIsoDate(values.dispatchDate))
    errors.dispatchDate = "Pick the dispatch date.";
  else if (values.dispatchDate < today)
    errors.dispatchDate = "Dispatch can't be in the past.";
  else if (values.dispatchDate > addDays(today, 30))
    errors.dispatchDate = "Dispatch must be within the next 30 days.";

  if (!isValidIsoDate(values.expectedArrivalDate))
    errors.expectedArrivalDate = "Pick the expected arrival date.";
  else if (
    isValidIsoDate(values.dispatchDate) &&
    values.expectedArrivalDate < values.dispatchDate
  )
    errors.expectedArrivalDate = "Arrival can't be before dispatch.";

  if (values.note.trim().length > RETURN_LIMITS.maxNote)
    errors.note = `Keep the note under ${RETURN_LIMITS.maxNote} characters.`;
  return errors;
};

export const validateCapa = (
  values: CapaValues,
  record: ReturnCase,
  today = getTodayIsoDate(),
): FieldErrors<CapaValues> => {
  const errors: FieldErrors<CapaValues> = {};
  const check = (
    key: "rootCause" | "correctiveAction" | "preventiveAction",
    what: string,
  ) => {
    const message = checkText(
      values[key],
      RETURN_LIMITS.minDetail,
      RETURN_LIMITS.maxReason,
      `Describe the ${what} (20+ characters).`,
    );
    if (message) errors[key] = message;
  };
  check("rootCause", "root cause");
  check("correctiveAction", "corrective action");
  check("preventiveAction", "preventive action");

  if (!isValidIsoDate(values.effectiveFrom))
    errors.effectiveFrom = "Pick when the fix takes effect.";
  else if (values.effectiveFrom < dateOnly(record.raisedAt))
    errors.effectiveFrom = "It can't be before the case was raised.";
  else if (values.effectiveFrom > addDays(today, 90))
    errors.effectiveFrom = "The fix must take effect within 90 days.";
  return errors;
};

export const validateReopen = (
  values: ReopenValues,
): FieldErrors<ReopenValues> => {
  const errors: FieldErrors<ReopenValues> = {};
  const reason = checkText(
    values.reason,
    RETURN_LIMITS.minDetail,
    RETURN_LIMITS.maxReason,
    "Explain what's wrong with the settlement (20+ characters).",
  );
  if (reason) errors.reason = reason;
  return errors;
};

export const validateCreateReturn = (
  values: CreateReturnValues,
  option: ReturnOrderOption | undefined,
): FieldErrors<CreateReturnValues> => {
  if (!option)
    return { purchaseOrderId: "Choose the purchase order the goods came on." };

  const errors: FieldErrors<CreateReturnValues> = {};
  const quantity = parseInteger(values.quantity);
  if (option.returnable <= 0)
    errors.quantity =
      "Everything received on this order is already under a return case.";
  else if (quantity === null || quantity < 1)
    errors.quantity = "Enter how many units are affected.";
  else if (quantity > option.returnable)
    errors.quantity = `Only ${formatQuantity(option.returnable, option.po.unit)} can still be returned on this order.`;

  const description = checkText(
    values.description,
    RETURN_LIMITS.minDetail,
    RETURN_LIMITS.maxReason,
    "Describe what's wrong (20+ characters).",
  );
  if (description) errors.description = description;

  if (values.raisedBy === "buyer" && values.evidence.length === 0)
    errors.evidence =
      "Attach the buyer's rejection report, photos or GRN remark.";
  return errors;
};

export const validateCancelReason = (reason: string) => {
  const length = reason.trim().length;
  return length >= RETURN_LIMITS.minReason && length <= RETURN_LIMITS.maxNote;
};

/* ------------------------------------------------------------------ */
/* Lists                                                               */
/* ------------------------------------------------------------------ */

const STATUS_PRIORITY: Record<ReturnStatus, number> = {
  awaiting_response: 0,
  correction_required: 1,
  replacement_pending: 2,
  reopened: 3,
  disputed: 4,
  under_review: 5,
  replacement_in_transit: 6,
  resolved: 7,
  withdrawn: 8,
};

export const sortReturns = (a: ReturnCase, b: ReturnCase) =>
  (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99) ||
  b.raisedAt.localeCompare(a.raisedAt);

export const matchesReturnFilter = (
  record: ReturnCase,
  filter: ReturnFilter,
  today = getTodayIsoDate(),
) => {
  if (filter === "all") return true;
  if (filter === "action_needed")
    return getReturnPermissions(record, today).needsAction;
  return RETURN_FILTER_GROUPS[filter].includes(record.status);
};

export const matchesReturnSearch = (record: ReturnCase, query: string) =>
  !query ||
  [
    record.id,
    record.purchaseOrderId,
    record.product,
    reasonLabel(record.reason),
    record.grnNumber ?? "",
    record.creditNote?.number ?? "",
    record.replacement?.trackingReference ?? "",
    record.settlement?.reference ?? "",
  ].some((text) => text.toLocaleLowerCase().includes(query));

/* ------------------------------------------------------------------ */
/* Downloads                                                           */
/* ------------------------------------------------------------------ */

export const downloadReturnDocument = (
  record: ReturnCase,
  file: UploadedFile,
) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample document "${file.name}" for return case ${record.id}.\r\nThe real file is served by the returns API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const downloadReturnSummary = (record: ReturnCase) => {
  const { creditNote, replacement, settlement, capa, dispute, reopen } = record;
  const money = (value: number | undefined) =>
    value === undefined ? "" : formatCurrency(value, record.currency);

  return downloadTextFile(
    buildTextDocument(`Return case statement ${record.id}`, [
      {
        rows: [
          ["Purchase order", record.purchaseOrderId],
          ["GRN", record.grnNumber ?? ""],
          ["Buyer", record.buyer],
          ["Product", record.product],
          ["Reason", reasonLabel(record.reason)],
          ["Quantity", formatQuantity(record.quantity, record.unit)],
          ["Claim value (incl. tax)", money(getClaimValue(record))],
          ["Raised", formatIstDateTime(record.raisedAt)],
          ["Raised by", record.raisedBy === "buyer" ? "Buyer" : "Supplier"],
          ["Status", getReturnStatusMeta(record.status).label],
        ],
      },
      {
        heading: "Settlement",
        rows: [
          ["Outcome", settlement ? outcomeLabel(settlement.outcome) : "Open"],
          ["Settled on", settlement ? formatIstDateTime(settlement.at) : ""],
          ["Amount", money(settlement?.amount)],
          ["Reference", settlement?.reference ?? ""],
          ["Goods", dispositionLabel(record.response?.disposition)],
        ],
      },
      ...(creditNote
        ? [
            {
              heading: "Credit note",
              rows: [
                ["Number", creditNote.number],
                ["Date", formatDate(creditNote.date)],
                ["Amount", money(creditNote.amount)],
                ["Status", creditNote.status],
              ] as const,
            },
          ]
        : []),
      ...(replacement
        ? [
            {
              heading: "Replacement",
              rows: [
                ["Quantity", formatQuantity(replacement.quantity, record.unit)],
                ["Carrier", replacement.carrier],
                ["Tracking", replacement.trackingReference],
                ["Dispatched", formatDate(replacement.dispatchDate)],
                [
                  "Received",
                  replacement.receivedAt
                    ? formatIstDateTime(replacement.receivedAt)
                    : "",
                ],
              ] as const,
            },
          ]
        : []),
      ...(dispute
        ? [
            {
              heading: "Dispute",
              rows: [
                ["Sent", formatIstDateTime(dispute.at)],
                ["Outcome", dispute.outcome ?? "Pending"],
                ["Buyer note", dispute.buyerNote ?? ""],
              ] as const,
            },
          ]
        : []),
      ...(capa
        ? [
            {
              heading: "Corrective action",
              rows: [
                ["Due", formatDate(capa.dueDate)],
                [
                  "Sent",
                  capa.submission ? formatIstDateTime(capa.submission.at) : "",
                ],
                ["Root cause", capa.submission?.rootCause ?? ""],
                ["Review", capa.review?.outcome ?? "Pending"],
              ] as const,
            },
          ]
        : []),
      ...(reopen
        ? [
            {
              heading: "Reopen request",
              rows: [
                ["Sent", formatIstDateTime(reopen.at)],
                ["Reason", reopen.reason],
                ["Outcome", reopen.outcome ?? "Pending"],
              ] as const,
            },
          ]
        : []),
    ]),
    `${sanitizeFileName(record.id)}-statement.txt`,
  );
};
