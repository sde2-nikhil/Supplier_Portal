import type {
  ReturnActivity,
  ReturnActor,
  ReturnCase,
} from "@/features/returns/types";
import type { UploadedFile } from "@/types/upload.types";
import {
  DURATION,
  isoDateFromToday,
  isoDateTimeFromNow,
} from "@/utils/deadline.utils";

export type ReturnSeed = Omit<
  ReturnCase,
  "product" | "unit" | "currency" | "unitPrice" | "taxRate" | "buyer"
>;

const daysAgo = (days: number) => isoDateTimeFromNow(-days * DURATION.DAY);

const doc = (name: string, days = 5, by = "ARB Quality"): UploadedFile => ({
  id: `ret-doc-${name}`,
  name,
  size: 160_000 + name.length * 1_000,
  mimeType: name.endsWith(".pdf")
    ? "application/pdf"
    : name.endsWith(".jpg")
      ? "image/jpeg"
      : "application/octet-stream",
  uploadedAt: daysAgo(days),
  uploadedBy: by,
});

let seq = 0;
const act = (
  days: number,
  actor: ReturnActor,
  title: string,
  description?: string,
): ReturnActivity => ({
  id: `ret-seed-${++seq}`,
  at: daysAgo(days),
  actor,
  title,
  description,
});

export const RETURN_SEEDS: ReturnSeed[] = [
  {
    id: "RET-2026-0014",
    purchaseOrderId: "PO-2026-0826",
    reason: "quality",
    quantity: 2,
    description:
      "Two chargers showed unstable output (46.1–51.8 V) under a 10 A load test. Units are quarantined at the incoming inspection bay.",
    evidence: [
      doc("RET-0014-load-test-report.pdf", 3),
      doc("RET-0014-unit-photos.jpg", 3),
    ],
    raisedBy: "buyer",
    raisedAt: daysAgo(3),
    respondBy: isoDateFromToday(4),
    status: "awaiting_response",
    rejectedCreditNoteNumbers: [],
    activity: [
      act(3, "quality", "Return case raised", "2 pcs failed the load test."),
    ],
    revision: 1,
  },
  {
    id: "RET-2026-0015",
    purchaseOrderId: "PO-2026-0815",
    reason: "wrong_item",
    quantity: 10,
    description:
      "Our packing team shipped 10 sleeves in 20 mm instead of 25 mm. Reporting this before the buyer's inspection picks it up.",
    evidence: [],
    raisedBy: "supplier",
    raisedAt: daysAgo(1),
    respondBy: isoDateFromToday(6),
    status: "awaiting_response",
    rejectedCreditNoteNumbers: [],
    activity: [act(1, "supplier", "Self-report raised", "10 pcs wrong size.")],
    revision: 1,
  },
  {
    id: "RET-2026-0012",
    purchaseOrderId: "PO-2026-0812",
    grnNumber: "GRN-2026-3291",
    reason: "damaged",
    quantity: 3,
    description:
      "Three fuse holders arrived with cracked housings. Outer carton was crushed on one corner.",
    evidence: [doc("RET-0012-damage-photos.jpg", 9)],
    raisedBy: "buyer",
    raisedAt: daysAgo(9),
    respondBy: isoDateFromToday(-2),
    status: "correction_required",
    response: {
      resolution: "credit_note",
      disposition: "scrap",
      at: daysAgo(7),
    },
    creditNote: {
      number: "CN/26-27/027",
      date: isoDateFromToday(-7),
      amount: 300.9,
      documents: [doc("CN-26-27-027.pdf", 7, "You")],
      submittedAt: daysAgo(7),
      status: "rejected",
      rejectionReason:
        "Our GSTIN is missing on the credit note. Reissue it with GSTIN 27AABCA1234F1Z5.",
      reviewedAt: daysAgo(2),
    },
    rejectedCreditNoteNumbers: ["CN/26-27/027"],
    activity: [
      act(9, "buyer", "Return case raised", "3 pcs damaged in transit."),
      act(7, "supplier", "Credit note sent", "CN/26-27/027"),
      act(2, "finance", "Credit note returned", "GSTIN missing."),
    ],
    revision: 3,
  },
  {
    id: "RET-2026-0009",
    purchaseOrderId: "PO-2026-0813",
    grnNumber: "GRN-2026-3307",
    reason: "quality",
    quantity: 5,
    description:
      "Five brackets have flash on the mounting holes, so cells don't seat flush. Sample photos attached.",
    evidence: [doc("RET-0009-inspection-report.pdf", 6)],
    raisedBy: "buyer",
    raisedAt: daysAgo(6),
    respondBy: isoDateFromToday(1),
    status: "replacement_pending",
    response: {
      resolution: "replacement",
      disposition: "collect",
      note: "We'll re-mould and ship 5 new brackets.",
      at: daysAgo(4),
    },
    rejectedCreditNoteNumbers: [],
    activity: [
      act(6, "quality", "Return case raised", "5 pcs failed inspection."),
      act(4, "supplier", "Replacement chosen", "Collecting rejected goods."),
    ],
    revision: 2,
  },
  {
    id: "RET-2026-0011",
    purchaseOrderId: "PO-2026-0815",
    reason: "short_shipment",
    quantity: 6,
    description:
      "Goods receipt counted 244 sleeves against 250 on the delivery challan.",
    evidence: [doc("RET-0011-grn-remark.pdf", 8, "ARB Stores")],
    raisedBy: "buyer",
    raisedAt: daysAgo(8),
    respondBy: isoDateFromToday(-1),
    status: "under_review",
    response: { resolution: "credit_note", at: daysAgo(5) },
    creditNote: {
      number: "CN/26-27/031",
      date: isoDateFromToday(-5),
      amount: 99.12,
      documents: [doc("CN-26-27-031.pdf", 5, "You")],
      submittedAt: daysAgo(5),
      status: "submitted",
    },
    rejectedCreditNoteNumbers: [],
    activity: [
      act(8, "buyer", "Return case raised", "6 pcs short."),
      act(5, "supplier", "Credit note sent", "CN/26-27/031"),
    ],
    revision: 2,
  },
  {
    id: "RET-2026-0005",
    purchaseOrderId: "PO-2026-0809",
    grnNumber: "GRN-2026-3210",
    reason: "wrong_item",
    quantity: 40,
    description: "40 m of sleeve measured 150 mm flat width instead of 160 mm.",
    evidence: [doc("RET-0005-measurement.jpg", 12)],
    raisedBy: "buyer",
    raisedAt: daysAgo(12),
    respondBy: isoDateFromToday(-5),
    status: "disputed",
    dispute: {
      reason:
        "Our dispatch QC shows 160 mm ±2 mm on every roll. 150 mm is the shrunk width after heat — please re-measure unshrunk stock.",
      documents: [doc("RET-0005-dispatch-qc.pdf", 10, "You")],
      at: daysAgo(10),
    },
    rejectedCreditNoteNumbers: [],
    activity: [
      act(12, "quality", "Return case raised", "40 m wrong width."),
      act(10, "supplier", "Claim disputed", "Dispatch QC report attached."),
    ],
    revision: 2,
  },
  {
    id: "RET-2026-0007",
    purchaseOrderId: "PO-2026-0811",
    reason: "damaged",
    quantity: 4,
    description:
      "Four reels arrived with crushed spools and kinked strip. Carrier damage noted on the POD.",
    evidence: [doc("RET-0007-pod-remark.pdf", 26, "ARB Stores")],
    raisedBy: "buyer",
    raisedAt: daysAgo(26),
    respondBy: isoDateFromToday(-19),
    status: "resolved",
    response: {
      resolution: "credit_note",
      disposition: "scrap",
      at: daysAgo(24),
    },
    creditNote: {
      number: "CN/26-27/024",
      date: isoDateFromToday(-24),
      amount: 31.2,
      documents: [doc("CN-26-27-024.pdf", 24, "You")],
      submittedAt: daysAgo(24),
      status: "approved",
      reviewedAt: daysAgo(12),
    },
    settlement: {
      outcome: "credit_posted",
      at: daysAgo(12),
      amount: 31.2,
      reference: "ADJ-2026-0418",
    },
    capa: { dueDate: isoDateFromToday(2) },
    rejectedCreditNoteNumbers: [],
    activity: [
      act(26, "buyer", "Return case raised", "4 reels damaged."),
      act(24, "supplier", "Credit note sent", "CN/26-27/024"),
      act(12, "finance", "Credit posted", "ADJ-2026-0418"),
    ],
    revision: 3,
  },
  {
    id: "RET-2026-0003",
    purchaseOrderId: "PO-2026-0807",
    grnNumber: "GRN-2026-3122",
    reason: "quality",
    quantity: 1,
    description:
      "One enclosure had a porous weld on the rear seam and failed the IP65 spray test.",
    evidence: [doc("RET-0003-ip-test.pdf", 60)],
    raisedBy: "buyer",
    raisedAt: daysAgo(60),
    respondBy: isoDateFromToday(-53),
    status: "resolved",
    response: {
      resolution: "replacement",
      disposition: "ship_back",
      at: daysAgo(58),
    },
    replacement: {
      quantity: 1,
      transportMode: "road",
      carrier: "Safexpress",
      trackingReference: "SX88231907",
      dispatchDate: isoDateFromToday(-55),
      expectedArrivalDate: isoDateFromToday(-51),
      dispatchedAt: daysAgo(55),
      receivedAt: daysAgo(50),
    },
    settlement: { outcome: "replaced", at: daysAgo(50) },
    capa: {
      dueDate: isoDateFromToday(-36),
      submission: {
        rootCause:
          "Weld wire spool changed mid-shift without re-qualifying the MIG parameters.",
        correctiveAction:
          "All enclosures from that shift re-tested; 3 more reworked before dispatch.",
        preventiveAction:
          "Parameter re-qualification is now a mandatory step on the spool-change checklist.",
        effectiveFrom: isoDateFromToday(-45),
        documents: [doc("RET-0003-8D-report.pdf", 44, "You")],
        at: daysAgo(44),
      },
      review: { outcome: "accepted", at: daysAgo(40) },
    },
    rejectedCreditNoteNumbers: [],
    activity: [
      act(60, "quality", "Return case raised", "1 pc failed IP65."),
      act(58, "supplier", "Replacement chosen"),
      act(55, "supplier", "Replacement shipped", "SX88231907"),
      act(50, "buyer", "Replacement received"),
      act(44, "supplier", "Corrective action sent"),
      act(40, "quality", "Corrective action accepted"),
    ],
    revision: 6,
  },
];
