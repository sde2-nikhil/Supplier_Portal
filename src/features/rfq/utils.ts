import type { FilterOption } from "@/components/ui/FilterSelect";
import {
  CREATE_RFQ_LIMITS,
  DELIVERY_TERM_OPTIONS,
  PAYMENT_TERM_OPTIONS,
  QUOTE_LIMITS,
  RFQ_CATEGORY_OPTIONS,
  RFQ_STATUS_META,
  TAX_RATE_OPTIONS,
} from "@/features/rfq/constants";
import type {
  CreateRfqValues,
  DetailsLocationState,
  FieldErrors,
  RfqActivity,
  RfqActivityActor,
  RfqDisplayStatus,
  RfqFilter,
  RfqItem,
  RfqPermissions,
  RfqQuoteRevision,
  RfqQuoteTotals,
  RfqQuoteValues,
  RfqRow,
} from "@/features/rfq/types";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import {
  endOfIstDay,
  formatIstDateTime,
  isoDateFromToday,
  isPast,
  toIstDateTime,
} from "@/utils/deadline.utils";
import {
  buildDatedFileName,
  buildTextDocument,
  downloadCsv,
  downloadTextFile,
} from "@/utils/download.utils";
import { createUploadId } from "@/utils/upload.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { getRfqDetailsPath, getRfqQuotePath } from "@/utils/routes";

/* ------------------------------------------------------------------ */
/* Generic helpers                                                     */
/* ------------------------------------------------------------------ */

export const getOptionLabel = <T extends string>(
  options: readonly FilterOption<T>[],
  value: T | undefined,
  fallback = "—",
): string =>
  options.find((option) => option.value === value)?.label ?? fallback;

const MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const round2 = (value: number) => Math.round(value * 100) / 100;

export const parseMoney = (value: string): number | null => {
  const clean = value.trim().replace(/,/g, "");
  if (!MONEY_PATTERN.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isFinite(parsed) ? parsed : null;
};

export const isValidQuantity = (quantity: number): boolean =>
  Number.isFinite(quantity) && quantity > 0;

export const createActivity = (
  actor: RfqActivityActor,
  title: string,
  description?: string,
): RfqActivity => ({
  id: createUploadId(),
  at: new Date().toISOString(),
  actor,
  title,
  description,
});

/* ------------------------------------------------------------------ */
/* Deadline, status and permissions                                    */
/* ------------------------------------------------------------------ */

export const getRfqDeadline = (rfq: Pick<RfqItem, "quoteBy">): Date | null =>
  toIstDateTime(rfq.quoteBy, "18:00");

export const getLatestRevision = (rfq: RfqItem): RfqQuoteRevision | undefined =>
  rfq.revisions[rfq.revisions.length - 1];

export const getRfqDisplayStatus = (
  rfq: RfqItem,
  now: number,
): RfqDisplayStatus =>
  (rfq.status === "awaiting_quote" || rfq.status === "draft") &&
  isPast(getRfqDeadline(rfq), now)
    ? "expired"
    : rfq.status;

export const getRfqPermissions = (
  rfq: RfqItem,
  now: number,
): RfqPermissions => {
  const deadline = getRfqDeadline(rfq);
  const deadlinePassed = isPast(deadline, now);
  const open = !deadlinePassed;
  const quantityOk = isValidQuantity(rfq.quantity);
  const latest = getLatestRevision(rfq);
  const hasQuote = Boolean(latest);
  const preQuote = rfq.status === "awaiting_quote" || rfq.status === "draft";
  const quoted = rfq.status === "submitted" || rfq.status === "under_review";
  const active = quoted || rfq.status === "negotiation";

  const counter = rfq.counterOffer;
  const counterExpired =
    rfq.status === "negotiation" &&
    Boolean(counter) &&
    isPast(endOfIstDay(counter?.respondBy), now);
  const canRespondToCounter =
    rfq.status === "negotiation" &&
    Boolean(counter) &&
    !counter?.response &&
    !counterExpired &&
    quantityOk;

  const quoteValidityLapsed =
    active &&
    Boolean(latest) &&
    isPast(endOfIstDay(latest?.quote.validUntil), now);

  const canQuote = preQuote && open && quantityOk;
  const canRevise = ((quoted && open) || canRespondToCounter) && quantityOk;

  let lockedReason: string | undefined;
  if (!quantityOk) {
    lockedReason =
      "This RFQ has an invalid quantity. Contact the buyer before quoting.";
  } else if (deadline === null) {
    lockedReason =
      "This RFQ has no valid deadline, so quoting is disabled. Contact the buyer.";
  } else if (deadlinePassed && preQuote) {
    lockedReason = `The deadline closed on ${formatIstDateTime(deadline)}. Quoting is no longer available.`;
  } else if (deadlinePassed && quoted) {
    lockedReason =
      "The deadline has passed. Your quotation can no longer be revised or withdrawn.";
  } else if (counterExpired) {
    lockedReason =
      "The counter-offer response window has closed. The buyer will decide on your current quotation.";
  }

  return {
    displayStatus: getRfqDisplayStatus(rfq, now),
    deadline,
    deadlinePassed,
    canQuote,
    canRevise,
    canWithdraw: quoted && open,
    canDiscardDraft: rfq.status === "draft" && open,
    canRespondToCounter,
    counterExpired,
    quoteValidityLapsed,
    hasQuote,
    lockedReason,
  };
};

export const getStatusMeta = (status: RfqDisplayStatus) =>
  RFQ_STATUS_META[status];

/* ------------------------------------------------------------------ */
/* Quotation values, totals and validation                             */
/* ------------------------------------------------------------------ */

export const getDefaultQuote = (rfq: RfqItem): RfqQuoteValues => {
  const source = rfq.quote ?? getLatestRevision(rfq)?.quote;
  if (source) return { ...source, attachments: [...source.attachments] };

  // Validity must cover at least the deadline: default to deadline + 30 days.
  const minimum =
    rfq.quoteBy > getTodayIsoDate() ? rfq.quoteBy : getTodayIsoDate();
  const validity = isValidIsoDate(minimum)
    ? isoDateFromToday(30, new Date(`${minimum}T00:00:00`))
    : isoDateFromToday(30);

  return {
    unitRate: "",
    freight: "",
    taxRate: "18",
    leadTimeDays: "",
    validUntil: validity,
    paymentTerms: "advance_50",
    deliveryTerms: "for_destination",
    notes: "",
    attachments: [],
  };
};

export const calculateQuoteTotals = (
  values: Pick<RfqQuoteValues, "unitRate" | "freight" | "taxRate">,
  quantity: number,
): RfqQuoteTotals | null => {
  const rate = parseMoney(values.unitRate);
  const freight = values.freight.trim() === "" ? 0 : parseMoney(values.freight);
  const taxPercent = Number(values.taxRate);

  if (
    rate === null ||
    freight === null ||
    !isValidQuantity(quantity) ||
    !Number.isFinite(taxPercent)
  ) {
    return null;
  }

  const subtotal = round2(rate * quantity);
  const tax = round2(((subtotal + freight) * taxPercent) / 100);
  const total = round2(subtotal + freight + tax);

  return Number.isFinite(total) ? { subtotal, freight, tax, total } : null;
};

/** Normalises user input before saving (trims, strips thousands separators). */
export const normalizeQuote = (values: RfqQuoteValues): RfqQuoteValues => ({
  ...values,
  unitRate: values.unitRate.trim().replace(/,/g, ""),
  freight: values.freight.trim().replace(/,/g, ""),
  leadTimeDays: values.leadTimeDays.trim(),
  notes: values.notes.trim(),
});

export const validateQuote = (
  values: RfqQuoteValues,
  rfq: RfqItem,
  { draft = false }: { draft?: boolean } = {},
): FieldErrors<RfqQuoteValues> => {
  const errors: FieldErrors<RfqQuoteValues> = {};
  const today = getTodayIsoDate();

  if (values.notes.length > QUOTE_LIMITS.maxNotes) {
    errors.notes = `Keep notes under ${QUOTE_LIMITS.maxNotes.toLocaleString("en-IN")} characters.`;
  }

  // Drafts may be incomplete, but whatever is filled in must be well-formed.
  const rate = parseMoney(values.unitRate);
  if (values.unitRate.trim() || !draft) {
    if (rate === null || rate <= 0)
      errors.unitRate = "Enter a unit rate greater than zero (max 2 decimals).";
    else if (rate > QUOTE_LIMITS.maxUnitRate)
      errors.unitRate = "Unit rate is too large.";
  }

  if (values.freight.trim()) {
    const freight = parseMoney(values.freight);
    if (freight === null)
      errors.freight = "Enter a valid amount, or leave blank for none.";
    else if (freight > QUOTE_LIMITS.maxFreight)
      errors.freight = "Freight amount is too large.";
  }

  if (!TAX_RATE_OPTIONS.some((option) => option.value === values.taxRate)) {
    errors.taxRate = "Select a valid tax rate.";
  }

  if (values.leadTimeDays.trim() || !draft) {
    const lead = Number(values.leadTimeDays.trim());
    if (
      !/^\d+$/.test(values.leadTimeDays.trim()) ||
      !Number.isSafeInteger(lead) ||
      lead < 1
    ) {
      errors.leadTimeDays = "Enter whole days, at least 1.";
    } else if (lead > QUOTE_LIMITS.maxLeadTimeDays) {
      errors.leadTimeDays = `Lead time can't exceed ${QUOTE_LIMITS.maxLeadTimeDays} days.`;
    }
  }

  if (values.validUntil || !draft) {
    if (!isValidIsoDate(values.validUntil)) {
      errors.validUntil = "Select a valid date.";
    } else if (values.validUntil < today) {
      errors.validUntil = "Validity can't be in the past.";
    } else if (isValidIsoDate(rfq.quoteBy) && values.validUntil < rfq.quoteBy) {
      errors.validUntil = `Validity must last at least until the deadline (${formatDate(rfq.quoteBy)}).`;
    } else if (
      values.validUntil > isoDateFromToday(QUOTE_LIMITS.maxValidityDays)
    ) {
      errors.validUntil = "Validity can't be more than a year away.";
    }
  }

  if (
    !PAYMENT_TERM_OPTIONS.some((option) => option.value === values.paymentTerms)
  ) {
    errors.paymentTerms = "Select payment terms.";
  }

  if (
    !DELIVERY_TERM_OPTIONS.some(
      (option) => option.value === values.deliveryTerms,
    )
  ) {
    errors.deliveryTerms = "Select delivery terms.";
  }

  return errors;
};

/** Non-blocking hint when the quoted lead time misses the buyer's required date. */
export const getLeadTimeWarning = (
  values: RfqQuoteValues,
  rfq: RfqItem,
): string | null => {
  const lead = Number(values.leadTimeDays);
  if (
    !rfq.requiredBy ||
    !isValidIsoDate(rfq.requiredBy) ||
    !Number.isSafeInteger(lead) ||
    lead < 1
  ) {
    return null;
  }
  const eta = isoDateFromToday(lead);
  return eta > rfq.requiredBy
    ? `Estimated delivery (${formatDate(eta)}) is after the buyer's required date (${formatDate(rfq.requiredBy)}). Mention this in your notes.`
    : null;
};

const comparable = (values: RfqQuoteValues) =>
  JSON.stringify({
    ...normalizeQuote(values),
    attachments: values.attachments.map((file) => file.id),
  });

export const isSameQuote = (a: RfqQuoteValues, b: RfqQuoteValues): boolean =>
  comparable(a) === comparable(b);

/* ------------------------------------------------------------------ */
/* Create RFQ (demo)                                                   */
/* ------------------------------------------------------------------ */

export const getEmptyCreateRfq = (): CreateRfqValues => ({
  requirement: "",
  productName: "",
  category: RFQ_CATEGORY_OPTIONS[0].value,
  specifications: "",
  quantity: "",
  unit: "pcs",
  currency: "INR",
  quoteBy: isoDateFromToday(7),
  requiredBy: isoDateFromToday(30),
  deliveryDestination: "",
  buyer: "",
  attachments: [],
});

export const validateCreateRfq = (
  values: CreateRfqValues,
  now: number = Date.now(),
): FieldErrors<CreateRfqValues> => {
  const errors: FieldErrors<CreateRfqValues> = {};
  const L = CREATE_RFQ_LIMITS;
  const requirement = values.requirement.trim();

  if (requirement.length < L.minRequirement)
    errors.requirement = `Describe the requirement in at least ${L.minRequirement} characters.`;
  else if (requirement.length > L.maxRequirement)
    errors.requirement = `Keep it under ${L.maxRequirement} characters.`;

  if (values.productName.trim().length > L.maxProductName)
    errors.productName = `Keep it under ${L.maxProductName} characters.`;
  if (values.specifications.length > L.maxSpecifications)
    errors.specifications = `Keep it under ${L.maxSpecifications} characters.`;

  const quantity = Number(values.quantity.trim());
  if (
    !/^\d+$/.test(values.quantity.trim()) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    errors.quantity = "Enter a whole number, at least 1.";
  } else if (quantity > L.maxQuantity) {
    errors.quantity = "Quantity is too large.";
  }

  const deadline = toIstDateTime(values.quoteBy, "18:00");
  if (!deadline) errors.quoteBy = "Select a valid deadline.";
  else if (isPast(deadline, now))
    errors.quoteBy = "The deadline (6:00 PM IST) must be in the future.";
  else if (values.quoteBy > isoDateFromToday(180))
    errors.quoteBy = "Deadline can't be more than 6 months away.";

  if (values.requiredBy) {
    if (!isValidIsoDate(values.requiredBy))
      errors.requiredBy = "Select a valid date.";
    else if (values.quoteBy && values.requiredBy <= values.quoteBy)
      errors.requiredBy = "Required date must be after the quotation deadline.";
  }

  if (!values.deliveryDestination.trim())
    errors.deliveryDestination = "Enter a delivery location.";
  else if (values.deliveryDestination.trim().length > L.maxDestination)
    errors.deliveryDestination = "Location is too long.";

  if (!values.buyer.trim()) errors.buyer = "Enter the buyer's name.";
  else if (values.buyer.trim().length > L.maxBuyer)
    errors.buyer = "Name is too long.";

  return errors;
};

/* ------------------------------------------------------------------ */
/* Downloads                                                           */
/* ------------------------------------------------------------------ */

const fileSafeId = (id: string) => id.replace(/[^\w.-]/g, "_");

export const buildRfqBrief = (rfq: RfqItem, now: number = Date.now()): string =>
  buildTextDocument(`Request for quotation ${rfq.id}`, [
    {
      heading: "Requirement",
      rows: [
        ["Requirement", rfq.requirement],
        ["Product", rfq.productName],
        [
          "Category",
          getOptionLabel(
            RFQ_CATEGORY_OPTIONS,
            rfq.category,
            rfq.category ?? "",
          ),
        ],
        ["Quantity", formatQuantity(rfq.quantity, rfq.unit)],
        ["Specifications", rfq.specifications],
      ],
    },
    {
      heading: "Commercial",
      rows: [
        ["Currency", rfq.currency],
        ["Quotation deadline", formatIstDateTime(getRfqDeadline(rfq))],
        ["Required by", rfq.requiredBy ? formatDate(rfq.requiredBy) : ""],
        ["Delivery destination", rfq.deliveryDestination],
        ["Buyer", rfq.buyer],
        ["Status", getStatusMeta(getRfqDisplayStatus(rfq, now)).label],
        [
          "Buyer attachments",
          rfq.buyerAttachments.map((file) => file.name).join(", "),
        ],
      ],
    },
  ]);

export const buildQuotationDocument = (
  rfq: RfqItem,
  revision: RfqQuoteRevision,
): string => {
  const { quote, totals } = revision;
  const money = (value: number) => formatCurrency(value, rfq.currency);

  return buildTextDocument(
    `Quotation for ${rfq.id} · Revision ${revision.revision}`,
    [
      {
        rows: [
          ["Requirement", rfq.requirement],
          ["Quantity", formatQuantity(rfq.quantity, rfq.unit)],
          ["Submitted", formatIstDateTime(revision.submittedAt)],
          ["Reason", revision.reason],
        ],
      },
      {
        heading: "Pricing",
        rows: [
          ["Unit rate", money(Number(quote.unitRate))],
          ["Subtotal", money(totals.subtotal)],
          ["Freight", money(totals.freight)],
          [`Tax (${quote.taxRate}%)`, money(totals.tax)],
          ["Total", money(totals.total)],
        ],
      },
      {
        heading: "Terms",
        rows: [
          ["Lead time", `${quote.leadTimeDays} days`],
          ["Valid until", formatDate(quote.validUntil)],
          [
            "Payment terms",
            getOptionLabel(PAYMENT_TERM_OPTIONS, quote.paymentTerms),
          ],
          [
            "Delivery terms",
            getOptionLabel(DELIVERY_TERM_OPTIONS, quote.deliveryTerms),
          ],
          ["Notes", quote.notes],
          [
            "Attachments",
            quote.attachments.map((file) => file.name).join(", "),
          ],
        ],
      },
    ],
  );
};

export const downloadRfqBrief = (rfq: RfqItem): boolean =>
  downloadTextFile(buildRfqBrief(rfq), `${fileSafeId(rfq.id)}-brief.txt`);

export const downloadQuotation = (
  rfq: RfqItem,
  revision = getLatestRevision(rfq),
): boolean =>
  revision
    ? downloadTextFile(
        buildQuotationDocument(rfq, revision),
        `${fileSafeId(rfq.id)}-quotation-rev${revision.revision}.txt`,
      )
    : false;

/** Buyer documents in the mock have no bytes, so generate a stand-in file. */
export const downloadBuyerAttachment = (rfq: RfqItem, name: string): boolean =>
  downloadTextFile(
    `Sample attachment "${name}" for ${rfq.id}.\r\nThe real file is served by the RFQ API.`,
    `${name.replace(/\.[^.]+$/, "")}-sample.txt`,
  );

export const exportRfqsCsv = (
  rfqs: readonly RfqItem[],
  now: number = Date.now(),
): boolean =>
  downloadCsv(
    [
      [
        "RFQ",
        "Requirement",
        "Quantity",
        "Currency",
        "Deadline",
        "Buyer",
        "Status",
        "Latest quote total",
        "Revisions",
      ],
      ...rfqs.map((rfq) => {
        const latest = getLatestRevision(rfq);
        return [
          rfq.id,
          rfq.requirement,
          formatQuantity(rfq.quantity, rfq.unit),
          rfq.currency,
          formatIstDateTime(getRfqDeadline(rfq)),
          rfq.buyer,
          getStatusMeta(getRfqDisplayStatus(rfq, now)).label,
          latest ? latest.totals.total : "",
          rfq.revisions.length,
        ];
      }),
    ],
    buildDatedFileName("rfqs", "csv"),
  );

export const isFilter = (value: string | null): value is RfqFilter =>
  value !== null && (value === "all" || value in RFQ_STATUS_META);

export const sortRows = (a: RfqRow, b: RfqRow) => {
  const aOpen = a.permissions.canQuote || a.permissions.canRespondToCounter;
  const bOpen = b.permissions.canQuote || b.permissions.canRespondToCounter;
  if (aOpen !== bOpen) return aOpen ? -1 : 1;
  if (aOpen)
    return (
      (a.permissions.deadline?.getTime() ?? 0) -
      (b.permissions.deadline?.getTime() ?? 0)
    );
  return b.rfq.createdAt.localeCompare(a.rfq.createdAt);
};

export const getPrimaryAction = ({ rfq, permissions }: RfqRow) => {
  if (permissions.canQuote) {
    return {
      label: rfq.status === "draft" ? "Continue draft" : "Prepare quote",
      to: getRfqQuotePath(rfq.id),
      variant: "primary" as const,
    };
  }
  if (permissions.canRespondToCounter) {
    return {
      label: "Respond",
      to: getRfqDetailsPath(rfq.id),
      variant: "primary" as const,
    };
  }
  return {
    label: "View",
    to: getRfqDetailsPath(rfq.id),
    variant: "secondary" as const,
  };
};

export const readNotice = (state: unknown): string | null =>
  typeof state === "object" &&
  state !== null &&
  typeof (state as DetailsLocationState).notice === "string"
    ? (state as DetailsLocationState).notice!
    : null;
