import type { RecordStatusMeta } from "@/components/record/types";
import {
  CHANGE_FIELD_OPTIONS,
  DECLINE_CATEGORY_OPTIONS,
  FULFILMENT_STATUSES,
  PO_ACTION_KEYS,
  PO_FILTER_GROUPS,
  PO_LIMITS,
  PO_STATUS_META,
  SHIP_GRACE_DAYS,
  TRANSPORT_OPTIONS,
} from "@/features/purchase-order/constants";
import type {
  CreatePoValues,
  FieldErrors,
  PoAcceptanceValues,
  PoActionKey,
  PoActivity,
  PoActor,
  PoChangeField,
  PoChangeValues,
  PoDeclineValues,
  PoDisplayStatus,
  PoFilter,
  PoInvoiceValues,
  PoPermissions,
  PoQuantities,
  PoRow,
  PoShipment,
  PoShipmentValues,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import type { UploadedFile } from "@/types/upload.types";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import {
  DURATION,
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
  downloadFile,
  downloadTextFile,
  sanitizeFileName,
} from "@/utils/download.utils";
import {
  formatCurrency,
  formatDate,
  formatQuantity,
} from "@/utils/format.utils";
import { containsCode } from "@/utils/sanitize.utils";
import { createUploadId } from "@/utils/upload.utils";

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
const INTEGER_PATTERN = /^\d+$/;
const INVOICE_NUMBER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/-]{2,29}$/;

export const round2 = (value: number) => Math.round(value * 100) / 100;

export const parseMoney = (value: string): number | null => {
  const clean = value.trim().replace(/,/g, "");
  if (!MONEY_PATTERN.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isFinite(parsed) ? parsed : null;
};

export const parseInteger = (value: string): number | null => {
  const clean = value.trim();
  if (!INTEGER_PATTERN.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

export const createPoActivity = (
  actor: PoActor,
  title: string,
  description?: string,
): PoActivity => ({
  id: createUploadId(),
  at: new Date().toISOString(),
  actor,
  title,
  description,
});

export const optionLabel = <T extends string>(
  options: readonly { value: T; label: string }[],
  value: T,
): string => options.find((option) => option.value === value)?.label ?? value;

export const isPoFilter = (value: string | null): value is PoFilter =>
  value === "all" || (value !== null && value in PO_FILTER_GROUPS);

export const isPoActionKey = (
  value: string | undefined,
): value is PoActionKey =>
  value !== undefined && (PO_ACTION_KEYS as readonly string[]).includes(value);

export const getPoStatusMeta = (status: PoDisplayStatus): RecordStatusMeta =>
  PO_STATUS_META[status];

/* ------------------------------------------------------------------ */
/* Money and quantities                                                */
/* ------------------------------------------------------------------ */

export const getPoTotals = (
  po: Pick<PurchaseOrderItem, "quantity" | "unitPrice" | "taxRate">,
  quantity = po.quantity,
) => {
  const subtotal = round2(quantity * po.unitPrice);
  const tax = round2((subtotal * po.taxRate) / 100);
  return { subtotal, tax, total: round2(subtotal + tax) };
};

export const getPoQuantities = (
  po: Pick<PurchaseOrderItem, "quantity" | "shipments" | "replacedQuantity">,
): PoQuantities => {
  const sum = (status: PoShipment["status"]) =>
    po.shipments
      .filter((shipment) => shipment.status === status)
      .reduce((total, shipment) => total + shipment.quantity, 0);

  const inTransit = sum("in_transit");
  const delivered = sum("delivered");
  const goodReceived = Math.max(0, delivered - po.replacedQuantity);

  return {
    ordered: po.quantity,
    inTransit,
    delivered,
    goodReceived,
    remaining: Math.max(0, po.quantity - inTransit - goodReceived),
  };
};

export const withDerivedQuantities = (
  po: PurchaseOrderItem,
): PurchaseOrderItem => {
  const quantities = getPoQuantities(po);
  return {
    ...po,
    value: getPoTotals(po).subtotal,
    dispatchAllocated: quantities.inTransit,
    received: quantities.goodReceived,
  };
};

/* ------------------------------------------------------------------ */
/* Deadlines, status and permissions                                   */
/* ------------------------------------------------------------------ */

export const getRespondDeadline = (po: Pick<PurchaseOrderItem, "respondBy">) =>
  toIstDateTime(po.respondBy, "18:00");

export const getInvoiceDeadline = (po: Pick<PurchaseOrderItem, "invoiceBy">) =>
  po.invoiceBy ? toIstDateTime(po.invoiceBy, "18:00") : null;

export const getShipWindowEnd = (
  po: Pick<PurchaseOrderItem, "deliveryDate">,
) =>
  isValidIsoDate(po.deliveryDate)
    ? endOfIstDay(
        isoDateFromToday(
          SHIP_GRACE_DAYS,
          new Date(`${po.deliveryDate}T12:00:00`),
        ),
      )
    : null;

export const getPoDisplayStatus = (
  po: PurchaseOrderItem,
  now: number,
): PoDisplayStatus =>
  po.status === "awaiting_acceptance" && isPast(getRespondDeadline(po), now)
    ? "expired"
    : po.status;

export const getNextPoDeadline = (
  po: PurchaseOrderItem,
  now: number = Date.now(),
): Date | null => {
  const candidates = [
    po.status === "awaiting_acceptance" ? getRespondDeadline(po) : null,
    FULFILMENT_STATUSES.includes(po.status)
      ? endOfIstDay(po.deliveryDate)
      : null,
    FULFILMENT_STATUSES.includes(po.status) ? getShipWindowEnd(po) : null,
    po.status === "invoice_pending" ? getInvoiceDeadline(po) : null,
    po.status === "payment_scheduled" && po.payment
      ? endOfIstDay(po.payment.dueDate)
      : null,
  ].filter((date): date is Date => date !== null && date.getTime() > now);

  return candidates.sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
};

export const getPoPermissions = (
  po: PurchaseOrderItem,
  now: number = Date.now(),
): PoPermissions => {
  const displayStatus = getPoDisplayStatus(po, now);
  const quantities = getPoQuantities(po);
  const respondDeadline = getRespondDeadline(po);
  const respondDeadlinePassed = isPast(respondDeadline, now);
  const deliveryDeadline = endOfIstDay(po.deliveryDate);
  const shipWindowEnd = getShipWindowEnd(po);
  const invoiceDeadline = getInvoiceDeadline(po);
  const pendingChange = po.changeRequests.find((change) => !change.response);

  const awaiting = po.status === "awaiting_acceptance";
  const fulfilment = FULFILMENT_STATUSES.includes(po.status);
  const canRespond = awaiting && !respondDeadlinePassed;
  const hasRemaining = quantities.remaining > 0;

  const deliveryOverdue =
    fulfilment && hasRemaining && isPast(deliveryDeadline, now);
  const shipWindowClosed = isPast(shipWindowEnd, now);
  const invoiceDeadlinePassed =
    po.status === "invoice_pending" && isPast(invoiceDeadline, now);
  const paymentOverdue =
    po.status === "payment_scheduled" &&
    !!po.payment &&
    isPast(endOfIstDay(po.payment.dueDate), now);

  const needsRejectionDecision =
    po.status === "invoice_pending" &&
    !!po.inspection &&
    po.inspection.rejectedQuantity > 0 &&
    !po.inspection.resolution;

  const billableQuantity =
    po.inspection?.acceptedQuantity ?? quantities.goodReceived;
  const billableAmount = getPoTotals(po, billableQuantity).total;

  const remindedAt = po.payment?.remindedAt
    ? new Date(po.payment.remindedAt).getTime()
    : 0;

  const changeFields: PoChangeField[] = canRespond
    ? ["deliveryDate", "quantity", "price", "other"]
    : fulfilment && hasRemaining
      ? ["deliveryDate"]
      : [];

  let lockedReason: string | undefined;
  if (displayStatus === "expired") {
    lockedReason = `The acceptance window closed on ${formatIstDateTime(respondDeadline)}. Accepting, declining and requesting changes are locked. Ask the buyer to re-release the order.`;
  } else if (po.status === "change_requested") {
    lockedReason =
      "Accept and decline are paused while the buyer reviews your change request.";
  } else if (fulfilment && hasRemaining && shipWindowClosed) {
    lockedReason = `The delivery window closed on ${formatIstDateTime(shipWindowEnd)}. New shipments are locked. Request a delivery date extension to continue.`;
  } else if (invoiceDeadlinePassed) {
    lockedReason = `The invoice window closed on ${formatIstDateTime(invoiceDeadline)}. Contact the buyer's finance team to reopen it.`;
  }

  return {
    displayStatus,
    quantities,
    respondDeadline,
    respondDeadlinePassed,
    deliveryDeadline,
    shipWindowEnd,
    deliveryOverdue,
    shipWindowClosed,
    invoiceDeadline,
    invoiceDeadlinePassed,
    paymentOverdue,
    pendingChange,
    changeFields: pendingChange ? [] : changeFields,
    canAccept: canRespond,
    canDecline: canRespond,
    canRequestChange: !pendingChange && changeFields.length > 0,
    canWithdrawChange: !!pendingChange,
    canCreateShipment: fulfilment && hasRemaining && !shipWindowClosed,
    needsRejectionDecision,
    canSubmitInvoice:
      po.status === "invoice_pending" &&
      !needsRejectionDecision &&
      !invoiceDeadlinePassed,
    canSendReminder: paymentOverdue && now - remindedAt > DURATION.DAY,
    canRate: po.status === "completed" && !po.feedback,
    billableQuantity,
    billableAmount,
    lockedReason,
  };
};

export const getActionAvailability = (
  action: PoActionKey,
  permissions: PoPermissions,
): { allowed: boolean; reason: string } => {
  const allowed = {
    accept: permissions.canAccept,
    decline: permissions.canDecline,
    change: permissions.canRequestChange,
    shipment: permissions.canCreateShipment,
    invoice: permissions.canSubmitInvoice,
  }[action];

  if (allowed) return { allowed, reason: "" };

  const status = getPoStatusMeta(permissions.displayStatus).label.toLowerCase();
  const fallback = `This action isn't available while the order is "${status}".`;

  if (action === "change" && permissions.pendingChange) {
    return {
      allowed,
      reason:
        "You already have a change request waiting for the buyer. Withdraw it first to send a new one.",
    };
  }
  if (action === "shipment" && permissions.quantities.remaining === 0) {
    return {
      allowed,
      reason: "The full order quantity is already shipped or received.",
    };
  }
  if (action === "invoice" && permissions.needsRejectionDecision) {
    return {
      allowed,
      reason:
        "Some goods were rejected in quality check. Choose a replacement or a credit note on the order page first.",
    };
  }
  return { allowed, reason: permissions.lockedReason ?? fallback };
};

/* ------------------------------------------------------------------ */
/* Progress, next steps, list helpers                                  */
/* ------------------------------------------------------------------ */

export const PO_PROGRESS_STEPS = [
  "Issued",
  "Accepted",
  "Shipped",
  "Received",
  "Invoiced",
  "Paid",
] as const;

export const getPoProgress = (
  po: PurchaseOrderItem,
  status: PoDisplayStatus,
): { current: number; failed: boolean; label?: string } => {
  switch (status) {
    case "awaiting_acceptance":
    case "change_requested":
      return { current: 1, failed: false };
    case "expired":
      return { current: 1, failed: true, label: "Expired" };
    case "declined":
      return { current: 1, failed: true, label: "Declined" };
    case "cancelled":
      return {
        current: po.acceptance ? 2 : 1,
        failed: true,
        label: "Cancelled",
      };
    case "in_progress":
      return { current: 2, failed: false };
    case "partially_received":
    case "received":
      return { current: 3, failed: false };
    case "invoice_pending":
    case "invoiced":
      return { current: 4, failed: false };
    case "payment_scheduled":
      return { current: 5, failed: false };
    case "completed":
      return { current: PO_PROGRESS_STEPS.length, failed: false };
  }
};

export const getPoNextSteps = (
  po: PurchaseOrderItem,
  permissions: PoPermissions,
): string[] => {
  switch (permissions.displayStatus) {
    case "awaiting_acceptance":
      return [
        "Check quantity, price, delivery date and buyer documents.",
        "Accept and commit dispatch / arrival dates — or decline with a reason.",
        "Need different terms? Request a change before the deadline.",
      ];
    case "change_requested":
      return [
        "The buyer reviews your proposed change.",
        "If approved, an amended PO (new revision) is released for acceptance.",
        "If rejected, accept or decline the original terms.",
      ];
    case "expired":
      return [
        "The buyer was told the order wasn't confirmed.",
        "Contact the buyer to re-release it if you can still deliver.",
      ];
    case "declined":
    case "cancelled":
      return [
        "No further action is needed.",
        "Download the PO copy for your records.",
      ];
    case "in_progress":
    case "partially_received":
      return [
        "Create a shipment notice for every consignment (partial shipments are fine).",
        "Attach the packing list or delivery challan.",
        "The buyer confirms receipt, then runs a quality check.",
        permissions.deliveryOverdue
          ? "Delivery is overdue — ship now or request an extension."
          : `Ship before ${formatDate(po.deliveryDate)} to stay on time.`,
      ];
    case "received":
      return [
        "The buyer inspects the goods and issues a GRN.",
        "Rejected goods can be replaced or settled with a credit note.",
        "You'll then be asked to submit your invoice.",
      ];
    case "invoice_pending":
      return permissions.needsRejectionDecision
        ? [
            "Choose: ship replacements, or invoice only accepted goods (credit note).",
            "Then upload your invoice before the deadline.",
          ]
        : [
            `Invoice up to ${formatCurrency(permissions.billableAmount, po.currency)} (accepted quantity incl. tax).`,
            "Attach the signed tax invoice PDF.",
            "Finance approves it and schedules payment.",
          ];
    case "invoiced":
      return [
        "Finance matches PO, GRN and invoice (3-way match).",
        "If something doesn't match, the invoice is returned for correction.",
      ];
    case "payment_scheduled":
      return [
        `Payment is due on ${po.payment ? formatDate(po.payment.dueDate) : "the due date"}.`,
        "You'll receive a payment advice with the bank reference.",
        "If it's overdue, send the buyer a reminder.",
      ];
    case "completed":
      return [
        "Download the order pack (PO, shipments, GRN, invoice, payment).",
        "Rate this buyer to help improve the process.",
        "Reconcile the payment in your account statement.",
      ];
  }
};

const STATUS_PRIORITY: Record<PoDisplayStatus, number> = {
  awaiting_acceptance: 0,
  invoice_pending: 1,
  in_progress: 2,
  partially_received: 2,
  change_requested: 3,
  payment_scheduled: 4,
  received: 5,
  invoiced: 5,
  completed: 7,
  expired: 8,
  declined: 8,
  cancelled: 8,
};

export const sortPoRows = (a: PoRow, b: PoRow) =>
  STATUS_PRIORITY[a.permissions.displayStatus] -
    STATUS_PRIORITY[b.permissions.displayStatus] ||
  b.po.issuedAt.localeCompare(a.po.issuedAt);

export const matchesPoFilter = (row: PoRow, filter: PoFilter) =>
  filter === "all" ||
  PO_FILTER_GROUPS[filter].includes(row.permissions.displayStatus);

export const getPoPrimaryAction = ({
  po,
  permissions,
}: PoRow): {
  label: string;
  action?: PoActionKey;
  variant: "primary" | "secondary";
} => {
  if (permissions.canAccept)
    return { label: "Accept order", action: "accept", variant: "primary" };
  if (permissions.canCreateShipment)
    return { label: "Create shipment", action: "shipment", variant: "primary" };
  if (permissions.needsRejectionDecision)
    return { label: "Resolve rejection", variant: "primary" };
  if (permissions.canSubmitInvoice)
    return { label: "Submit invoice", action: "invoice", variant: "primary" };
  if (permissions.deliveryOverdue && permissions.canRequestChange)
    return { label: "Request extension", action: "change", variant: "primary" };
  if (po.status === "completed" && permissions.canRate)
    return { label: "Rate buyer", variant: "secondary" };
  return { label: "View order", variant: "secondary" };
};

export const getChangeCurrentValue = (
  po: PurchaseOrderItem,
  field: PoChangeField,
): string => {
  switch (field) {
    case "deliveryDate":
      return po.deliveryDate;
    case "quantity":
      return String(po.quantity);
    case "price":
      return String(po.unitPrice);
    case "other":
      return po.paymentTerms;
  }
};

export const formatChangeValue = (
  po: Pick<PurchaseOrderItem, "currency" | "unit">,
  field: PoChangeField,
  value: string,
): string => {
  switch (field) {
    case "deliveryDate":
      return formatDate(value);
    case "quantity":
      return formatQuantity(Number(value), po.unit);
    case "price":
      return `${formatCurrency(Number(value), po.currency)} / ${po.unit}`;
    case "other":
      return value;
  }
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const reasonError = (reason: string, label = "a reason") => {
  const length = reason.trim().length;
  if (length < PO_LIMITS.minReason)
    return `Enter ${label} of at least ${PO_LIMITS.minReason} characters.`;
  if (length > PO_LIMITS.maxReason)
    return `Keep it under ${PO_LIMITS.maxReason} characters.`;
  return undefined;
};

export const validateAcceptance = (
  values: PoAcceptanceValues,
  po: PurchaseOrderItem,
  today = getTodayIsoDate(),
): FieldErrors<PoAcceptanceValues> => {
  const errors: FieldErrors<PoAcceptanceValues> = {};
  const { promisedDispatchDate: dispatch, expectedArrivalDate: arrival } =
    values;

  if (!isValidIsoDate(dispatch))
    errors.promisedDispatchDate = "Select a dispatch date.";
  else if (dispatch < today)
    errors.promisedDispatchDate = "Dispatch date can't be in the past.";

  if (!isValidIsoDate(arrival))
    errors.expectedArrivalDate = "Select an arrival date.";
  else if (isValidIsoDate(dispatch) && arrival < dispatch)
    errors.expectedArrivalDate = "Arrival must be on or after dispatch.";
  else if (arrival > po.deliveryDate)
    errors.expectedArrivalDate = `This is after the required delivery date (${formatDate(po.deliveryDate)}). Request a delivery date change instead.`;

  if (values.note.trim().length > PO_LIMITS.maxNote)
    errors.note = `Keep the note under ${PO_LIMITS.maxNote} characters.`;
  if (!values.acceptedTerms)
    errors.acceptedTerms = "Confirm that you accept the order terms.";
  return errors;
};

export const validateDecline = (
  values: PoDeclineValues,
): FieldErrors<PoDeclineValues> => {
  const reason = reasonError(values.reason);
  return reason ? { reason } : {};
};

export const validateChange = (
  values: PoChangeValues,
  po: PurchaseOrderItem,
  allowedFields: readonly PoChangeField[],
  today = getTodayIsoDate(),
): FieldErrors<PoChangeValues> => {
  const errors: FieldErrors<PoChangeValues> = {};
  const proposed = values.proposedValue.trim();
  const current = getChangeCurrentValue(po, values.field);

  if (!allowedFields.includes(values.field)) {
    errors.field = "This change can't be requested at this stage.";
  } else if (!proposed) {
    errors.proposedValue = "Enter the value you propose.";
  } else if (values.field === "deliveryDate") {
    if (!isValidIsoDate(proposed))
      errors.proposedValue = "Select a valid date.";
    else if (proposed <= today) errors.proposedValue = "Pick a future date.";
    else if (proposed === current)
      errors.proposedValue = "That's already the delivery date.";
  } else if (values.field === "quantity") {
    const quantity = parseInteger(proposed);
    if (quantity === null || quantity < 1 || quantity > PO_LIMITS.maxQuantity)
      errors.proposedValue = "Enter a whole quantity of 1 or more.";
    else if (quantity === po.quantity)
      errors.proposedValue = "That's the current quantity.";
  } else if (values.field === "price") {
    const price = parseMoney(proposed);
    if (price === null || price <= 0 || price > PO_LIMITS.maxUnitPrice)
      errors.proposedValue = "Enter a price above 0 with up to 2 decimals.";
    else if (price === po.unitPrice)
      errors.proposedValue = "That's the current unit price.";
  } else if (proposed.length > 200) {
    errors.proposedValue = "Keep the proposal under 200 characters.";
  }

  const reason = reasonError(values.reason);
  if (reason) errors.reason = reason;
  return errors;
};

export const validateShipment = (
  values: PoShipmentValues,
  remaining: number,
  today = getTodayIsoDate(),
): FieldErrors<PoShipmentValues> => {
  const errors: FieldErrors<PoShipmentValues> = {};
  const quantity = parseInteger(values.quantity);
  const packages = parseInteger(values.packageCount);

  if (quantity === null || quantity < 1)
    errors.quantity = "Enter a whole quantity of 1 or more.";
  else if (quantity > remaining)
    errors.quantity = `Only ${remaining} left to ship on this order.`;

  if (!isValidIsoDate(values.plannedDispatchDate))
    errors.plannedDispatchDate = "Select a dispatch date.";
  else if (values.plannedDispatchDate < today)
    errors.plannedDispatchDate = "Dispatch date can't be in the past.";

  if (!isValidIsoDate(values.expectedArrivalDate))
    errors.expectedArrivalDate = "Select an arrival date.";
  else if (
    isValidIsoDate(values.plannedDispatchDate) &&
    values.expectedArrivalDate < values.plannedDispatchDate
  )
    errors.expectedArrivalDate = "Arrival must be on or after dispatch.";

  const carrier = values.carrier.trim();
  if (carrier.length < 2 || carrier.length > PO_LIMITS.maxCarrier)
    errors.carrier = "Enter the carrier or forwarder name.";

  if (values.trackingReference.trim().length > PO_LIMITS.maxTracking)
    errors.trackingReference = `Keep it under ${PO_LIMITS.maxTracking} characters.`;

  if (packages === null || packages < 1 || packages > PO_LIMITS.maxPackages)
    errors.packageCount = "Enter the number of packages (1 or more).";

  if (values.note.trim().length > PO_LIMITS.maxNote)
    errors.note = `Keep the note under ${PO_LIMITS.maxNote} characters.`;

  if (values.documents.length === 0)
    errors.documents = "Attach the packing list or delivery challan.";
  return errors;
};

export const validateInvoice = (
  values: PoInvoiceValues,
  po: PurchaseOrderItem,
  maxAmount: number,
  today = getTodayIsoDate(),
): FieldErrors<PoInvoiceValues> => {
  const errors: FieldErrors<PoInvoiceValues> = {};
  const number = values.number.trim();
  const amount = parseMoney(values.amount);

  if (!INVOICE_NUMBER_PATTERN.test(number))
    errors.number = "Use 3–30 letters, numbers, / or -.";
  else if (
    po.rejectedInvoiceNumbers.some(
      (rejected) => rejected.toLowerCase() === number.toLowerCase(),
    )
  )
    errors.number = `${number} was rejected. Issue a new invoice number.`;

  if (!isValidIsoDate(values.date)) errors.date = "Select the invoice date.";
  else if (values.date > today)
    errors.date = "Invoice date can't be in the future.";
  else if (values.date < po.issuedAt.slice(0, 10))
    errors.date = "Invoice date can't be before the PO date.";

  if (amount === null || amount <= 0)
    errors.amount = "Enter the invoice total with up to 2 decimals.";
  else if (amount > maxAmount + 0.009)
    errors.amount = `Can't exceed ${formatCurrency(maxAmount, po.currency)} (accepted quantity incl. tax).`;

  if (values.documents.length === 0)
    errors.documents = "Attach the signed tax invoice.";
  return errors;
};

export const getEmptyCreatePo = (): CreatePoValues => ({
  product: "",
  quantity: "",
  unit: "pcs",
  unitPrice: "",
  currency: "INR",
  taxRate: "18",
  buyer: "ARB Procurement",
  deliveryDestination: "",
  paymentTermDays: "30",
  respondBy: isoDateFromToday(3),
  deliveryDate: isoDateFromToday(21),
  buyerNotes: "",
  documents: [],
});

export const validateCreatePo = (
  values: CreatePoValues,
  today = getTodayIsoDate(),
): FieldErrors<CreatePoValues> => {
  const errors: FieldErrors<CreatePoValues> = {};
  const quantity = parseInteger(values.quantity);
  const price = parseMoney(values.unitPrice);

  if (values.product.trim().length < 3)
    errors.product = "Enter the product (3+ characters).";
  else if (containsCode(values.product))
    errors.product =
      "Use plain text only. Symbols like { } < > aren't allowed.";
  if (quantity === null || quantity < 1 || quantity > PO_LIMITS.maxQuantity)
    errors.quantity = "Enter a whole quantity of 1 or more.";
  if (price === null || price <= 0 || price > PO_LIMITS.maxUnitPrice)
    errors.unitPrice = "Enter a unit price above 0.";
  if (values.buyer.trim().length < 2) errors.buyer = "Enter the buyer name.";
  if (values.deliveryDestination.trim().length < 3)
    errors.deliveryDestination = "Enter the delivery destination.";
  if (!isValidIsoDate(values.respondBy) || values.respondBy < today)
    errors.respondBy = "Pick today or a later date.";
  if (!isValidIsoDate(values.deliveryDate))
    errors.deliveryDate = "Pick a delivery date.";
  else if (
    isValidIsoDate(values.respondBy) &&
    values.deliveryDate <= values.respondBy
  )
    errors.deliveryDate = "Delivery must be after the acceptance deadline.";
  if (values.buyerNotes.trim().length > PO_LIMITS.maxNote)
    errors.buyerNotes = `Keep notes under ${PO_LIMITS.maxNote} characters.`;
  return errors;
};

export const focusFirstError = <T>(errors: FieldErrors<T>, prefix: string) => {
  const key = Object.keys(errors).find(
    (candidate) => errors[candidate as keyof T],
  );
  if (!key) return false;
  const element = document.getElementById(`${prefix}-${key}`);
  element?.scrollIntoView({ behavior: "smooth", block: "center" });
  element
    ?.querySelector<HTMLElement>("input, textarea, button")
    ?.focus({ preventScroll: true });
  return true;
};

const fileSafe = (id: string) => sanitizeFileName(id);

const orderRows = (po: PurchaseOrderItem) => {
  const totals = getPoTotals(po);
  return [
    ["Purchase order", `${po.id} (revision ${po.revision})`],
    ["Issued", formatDate(po.issuedAt)],
    ["Buyer", po.buyer],
    ["Product", po.product],
    ["Quantity", formatQuantity(po.quantity, po.unit)],
    ["Unit price", formatCurrency(po.unitPrice, po.currency)],
    ["Subtotal", formatCurrency(totals.subtotal, po.currency)],
    [`GST (${po.taxRate}%)`, formatCurrency(totals.tax, po.currency)],
    ["Total", formatCurrency(totals.total, po.currency)],
    ["Delivery date", formatDate(po.deliveryDate)],
    ["Delivery destination", po.deliveryDestination],
    ["Payment terms", po.paymentTerms],
    ["Source RFQ", po.rfqId ?? ""],
  ] as const;
};

export const buildPoCopy = (po: PurchaseOrderItem, now = Date.now()) =>
  buildTextDocument(`Purchase order ${po.id}`, [
    { rows: orderRows(po) },
    {
      heading: "Status",
      rows: [
        ["Status", getPoStatusMeta(getPoDisplayStatus(po, now)).label],
        ["Accept by", formatIstDateTime(getRespondDeadline(po))],
        ["Buyer notes", po.buyerNotes ?? ""],
      ],
    },
  ]);

export const downloadPoCopy = (po: PurchaseOrderItem) =>
  downloadTextFile(buildPoCopy(po), `${fileSafe(po.id)}-rev${po.revision}.txt`);

export const downloadShipmentNotice = (
  po: PurchaseOrderItem,
  shipment: PoShipment,
) =>
  downloadTextFile(
    buildTextDocument(`Advance shipment notice ${shipment.id}`, [
      {
        rows: [
          ["Purchase order", po.id],
          ["Product", po.product],
          ["Quantity", formatQuantity(shipment.quantity, po.unit)],
          ["Planned dispatch", formatDate(shipment.plannedDispatchDate)],
          ["Expected arrival", formatDate(shipment.expectedArrivalDate)],
          ["Transport", optionLabel(TRANSPORT_OPTIONS, shipment.transportMode)],
          ["Carrier", shipment.carrier],
          ["Tracking / booking", shipment.trackingReference],
          ["Packages", shipment.packageCount],
          [
            "Status",
            shipment.status === "delivered" ? "Delivered" : "In transit",
          ],
          ["Replacement", shipment.replacement ? "Yes" : "No"],
          ["Note", shipment.note ?? ""],
        ],
      },
    ]),
    `${fileSafe(shipment.id)}-asn.txt`,
  );

export const downloadGrn = (po: PurchaseOrderItem) =>
  po.inspection
    ? downloadTextFile(
        buildTextDocument(`Goods receipt note ${po.inspection.grnNumber}`, [
          {
            rows: [
              ["Purchase order", po.id],
              ["Product", po.product],
              [
                "Accepted",
                formatQuantity(po.inspection.acceptedQuantity, po.unit),
              ],
              [
                "Rejected",
                formatQuantity(po.inspection.rejectedQuantity, po.unit),
              ],
              ["Inspected", formatIstDateTime(po.inspection.at)],
              ["Inspector note", po.inspection.note ?? ""],
              [
                "Resolution",
                po.inspection.resolution === "credit_note"
                  ? "Credit note (invoice accepted quantity)"
                  : po.inspection.resolution === "replacement"
                    ? "Replacement shipment"
                    : "",
              ],
            ],
          },
        ]),
        `${fileSafe(po.inspection.grnNumber)}.txt`,
      )
    : false;

export const downloadInvoiceCopy = (po: PurchaseOrderItem) =>
  po.invoice
    ? downloadTextFile(
        buildTextDocument(`Invoice ${po.invoice.number}`, [
          {
            rows: [
              ["Purchase order", po.id],
              ["Invoice date", formatDate(po.invoice.date)],
              ["Amount", formatCurrency(po.invoice.amount, po.currency)],
              ["Submitted", formatIstDateTime(po.invoice.submittedAt)],
              ["Status", po.invoice.status],
              ["Rejection reason", po.invoice.rejectionReason ?? ""],
            ],
          },
        ]),
        `${fileSafe(po.invoice.number)}.txt`,
      )
    : false;

export const downloadPaymentAdvice = (po: PurchaseOrderItem) =>
  po.payment
    ? downloadTextFile(
        buildTextDocument(`Payment advice · ${po.id}`, [
          {
            rows: [
              ["Invoice", po.invoice?.number ?? ""],
              ["Amount", formatCurrency(po.payment.amount, po.currency)],
              ["Due date", formatDate(po.payment.dueDate)],
              [
                "Paid on",
                po.payment.paidAt
                  ? formatIstDateTime(po.payment.paidAt)
                  : "Not paid yet",
              ],
              ["Bank reference", po.payment.reference ?? ""],
            ],
          },
        ]),
        `${fileSafe(po.id)}-payment-advice.txt`,
      )
    : false;

export const downloadOrderPack = (po: PurchaseOrderItem) =>
  downloadTextFile(
    buildTextDocument(`Order pack · ${po.id}`, [
      { heading: "Order", rows: orderRows(po) },
      ...po.shipments.map((shipment) => ({
        heading: `Shipment ${shipment.id}`,
        rows: [
          ["Quantity", formatQuantity(shipment.quantity, po.unit)],
          ["Carrier", shipment.carrier],
          ["Tracking", shipment.trackingReference],
          [
            "Delivered",
            shipment.deliveredAt
              ? formatIstDateTime(shipment.deliveredAt)
              : "In transit",
          ],
        ] as const,
      })),
      {
        heading: "Goods receipt",
        rows: [
          ["GRN", po.inspection?.grnNumber ?? ""],
          [
            "Accepted",
            po.inspection
              ? formatQuantity(po.inspection.acceptedQuantity, po.unit)
              : "",
          ],
          [
            "Rejected",
            po.inspection
              ? formatQuantity(po.inspection.rejectedQuantity, po.unit)
              : "",
          ],
        ],
      },
      {
        heading: "Invoice & payment",
        rows: [
          ["Invoice", po.invoice?.number ?? ""],
          [
            "Invoice amount",
            po.invoice ? formatCurrency(po.invoice.amount, po.currency) : "",
          ],
          [
            "Paid on",
            po.payment?.paidAt ? formatIstDateTime(po.payment.paidAt) : "",
          ],
          ["Bank reference", po.payment?.reference ?? ""],
        ],
      },
    ]),
    `${fileSafe(po.id)}-order-pack.txt`,
  );

export const downloadPoDocument = (
  po: PurchaseOrderItem,
  file: UploadedFile,
) =>
  file.file
    ? downloadFile(file.file, file.name)
    : downloadTextFile(
        `Sample document "${file.name}" for ${po.id}.\r\nThe real file is served by the purchase order API.`,
        `${file.name.replace(/\.[^.]+$/, "")}-sample.txt`,
      );

export const exportPurchaseOrdersCsv = (
  orders: readonly PurchaseOrderItem[],
  now: number = Date.now(),
) =>
  downloadCsv(
    [
      [
        "Purchase order",
        "Product",
        "Buyer",
        "Quantity",
        "Received",
        "Unit price",
        "Total incl. tax",
        "Currency",
        "Delivery date",
        "Accept by",
        "Status",
      ],
      ...orders.map((po) => [
        po.id,
        po.product,
        po.buyer,
        formatQuantity(po.quantity, po.unit),
        po.received,
        po.unitPrice,
        getPoTotals(po).total,
        po.currency,
        formatDate(po.deliveryDate),
        po.status === "awaiting_acceptance"
          ? formatIstDateTime(getRespondDeadline(po))
          : "",
        getPoStatusMeta(getPoDisplayStatus(po, now)).label,
      ]),
    ],
    buildDatedFileName("purchase-orders", "csv"),
  );

export const declineCategoryLabel = (value: PoDeclineValues["category"]) =>
  optionLabel(DECLINE_CATEGORY_OPTIONS, value);

export const changeFieldLabel = (value: PoChangeField) =>
  optionLabel(CHANGE_FIELD_OPTIONS, value);
