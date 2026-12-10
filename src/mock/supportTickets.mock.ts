import type { RecordActivityEntry } from "@/components/record/types";
import type {
  SupportActor,
  SupportMessage,
  SupportTicket,
} from "@/features/support/types";
import type { UploadedFile } from "@/types/upload.types";
import { DURATION, isoDateTimeFromNow } from "@/utils/deadline.utils";

const { HOUR, DAY } = DURATION;
const ago = (ms: number) => isoDateTimeFromNow(-ms);
const ahead = (ms: number) => isoDateTimeFromNow(ms);

let seq = 0;

const doc = (name: string, size: number, at: string): UploadedFile => ({
  id: `tkt-doc-${++seq}`,
  name,
  size,
  mimeType: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
  uploadedAt: at,
  uploadedBy: "You",
});

const msg = (
  from: SupportMessage["from"],
  author: string,
  kind: SupportMessage["kind"],
  at: string,
  text: string,
  documents: UploadedFile[] = [],
): SupportMessage => ({
  id: `tkt-msg-${++seq}`,
  from,
  author,
  kind,
  at,
  text,
  documents,
});

const act = (
  actor: SupportActor,
  at: string,
  title: string,
  description?: string,
): RecordActivityEntry => ({
  id: `tkt-act-${++seq}`,
  actor,
  at,
  title,
  description,
});

const base = {
  relatedPath: null,
  resolvedAt: null,
  autoCloseAt: null,
  closedAt: null,
  closeReason: null,
  reopenCount: 0,
  escalation: null,
  feedback: null,
  revision: 1,
} as const;

export const SUPPORT_TICKETS_MOCK: SupportTicket[] = [
  {
    ...base,
    id: "TKT-0042",
    subject: "Invoice document clarification",
    category: "invoice",
    priority: "high",
    relatedDocument: "INV-2026-0118",
    status: "awaiting_reply",
    assignedTeam: "ARB Finance",
    createdAt: ago(3 * DAY),
    lastUpdated: ago(5 * HOUR),
    responseDueAt: null,
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(3 * DAY),
        "INV-2026-0118 shows 'document missing' although we uploaded the signed invoice with the shipment. Can you check?",
        [doc("INV-2026-0118.pdf", 248_000, ago(3 * DAY))],
      ),
      msg(
        "support",
        "ARB Finance",
        "request",
        ago(5 * HOUR),
        "Thanks — we found the invoice. Please upload the signed delivery challan for DN-2026-0014 so we can match it to the goods receipt.",
      ),
    ],
    activity: [
      act(
        "supplier",
        ago(3 * DAY),
        "Ticket raised",
        "High priority · ARB Finance",
      ),
      act("support", ago(5 * HOUR), "ARB Finance asked for more information"),
    ],
  },
  {
    ...base,
    id: "TKT-0038",
    subject: "Delivery slot for next consignment",
    category: "shipment",
    priority: "normal",
    relatedDocument: "SHP-2026-0102",
    status: "open",
    assignedTeam: "ARB Logistics",
    createdAt: ago(20 * HOUR),
    lastUpdated: ago(20 * HOUR),
    responseDueAt: ahead(28 * HOUR),
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(20 * HOUR),
        "Can we move the delivery slot for SHP-2026-0102 to Thursday morning? Dock 3 is booked on Wednesday.",
      ),
    ],
    activity: [
      act(
        "supplier",
        ago(20 * HOUR),
        "Ticket raised",
        "Normal priority · ARB Logistics",
      ),
    ],
  },
  {
    ...base,
    id: "TKT-0036",
    subject: "Payment not received for PO-2026-0842",
    category: "payment",
    priority: "high",
    relatedDocument: "PO-2026-0842",
    status: "open",
    assignedTeam: "ARB Finance",
    createdAt: ago(2 * DAY),
    lastUpdated: ago(2 * DAY),
    responseDueAt: ago(DAY),
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(2 * DAY),
        "Payment for PO-2026-0842 was due last week but hasn't reached our account. Please share the UTR or the expected date.",
      ),
    ],
    activity: [
      act(
        "supplier",
        ago(2 * DAY),
        "Ticket raised",
        "High priority · ARB Finance",
      ),
      act("system", ago(DAY), "Response target passed"),
    ],
  },
  {
    ...base,
    id: "TKT-0031",
    subject: "Supplier SKU mapping",
    category: "catalogue",
    priority: "normal",
    relatedDocument: "LST-1042",
    status: "resolved",
    assignedTeam: "ARB Catalogue",
    createdAt: ago(6 * DAY),
    lastUpdated: ago(DAY),
    responseDueAt: null,
    resolvedAt: ago(DAY),
    autoCloseAt: ahead(6 * DAY),
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(6 * DAY),
        "LST-1042 is mapped to the wrong ARB SKU, so it doesn't show up in RFQs for 48V packs.",
      ),
      msg(
        "support",
        "ARB Catalogue",
        "update",
        ago(4 * DAY),
        "We've reproduced it. The mapping is being corrected in the master data.",
      ),
      msg(
        "support",
        "ARB Catalogue",
        "resolution",
        ago(DAY),
        "Fixed — LST-1042 now maps to ARB-BAT-48V-100. It will appear in new RFQs from today.",
      ),
    ],
    activity: [
      act("supplier", ago(6 * DAY), "Ticket raised"),
      act("support", ago(4 * DAY), "ARB Catalogue posted an update"),
      act("support", ago(DAY), "Marked resolved"),
    ],
  },
  {
    ...base,
    id: "TKT-0027",
    subject: "Can't download the account statement PDF",
    category: "portal_issue",
    priority: "normal",
    relatedDocument: null,
    status: "closed",
    assignedTeam: "Portal support",
    createdAt: ago(12 * DAY),
    lastUpdated: ago(8 * DAY),
    responseDueAt: null,
    resolvedAt: ago(9 * DAY),
    closedAt: ago(8 * DAY),
    closeReason: "confirmed",
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(12 * DAY),
        "The 'Download PDF' button on the account statement does nothing in Safari.",
      ),
      msg(
        "support",
        "Portal support",
        "resolution",
        ago(9 * DAY),
        "A fix for Safari is live. Please refresh the page and try again.",
      ),
    ],
    activity: [
      act("supplier", ago(12 * DAY), "Ticket raised"),
      act("support", ago(9 * DAY), "Marked resolved"),
      act("supplier", ago(8 * DAY), "You confirmed the fix"),
    ],
  },
  {
    ...base,
    id: "TKT-0019",
    subject: "Credit note for damaged sleeves",
    category: "return",
    priority: "normal",
    relatedDocument: "RET-2026-0009",
    status: "closed",
    assignedTeam: "ARB Quality & finance",
    createdAt: ago(30 * DAY),
    lastUpdated: ago(18 * DAY),
    responseDueAt: null,
    resolvedAt: ago(25 * DAY),
    closedAt: ago(18 * DAY),
    closeReason: "auto_closed",
    feedback: { at: ago(17 * DAY), rating: "helpful", comment: "" },
    messages: [
      msg(
        "supplier",
        "You",
        "message",
        ago(30 * DAY),
        "Which credit note format do you need for RET-2026-0009?",
      ),
      msg(
        "support",
        "ARB Quality & finance",
        "resolution",
        ago(25 * DAY),
        "Use the standard GST credit note and quote the return case ID in the remarks.",
      ),
    ],
    activity: [
      act("supplier", ago(30 * DAY), "Ticket raised"),
      act("support", ago(25 * DAY), "Marked resolved"),
      act("system", ago(18 * DAY), "Closed automatically"),
    ],
  },
];
