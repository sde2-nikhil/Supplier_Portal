import {
  BuildingIcon,
  DocumentIcon,
  TruckIcon,
  WalletIcon,
} from "@/components/ui/icons";
import type { HelpArticle } from "@/features/help-centre/types";

export const TOPICS = [
  { label: "Getting started", icon: BuildingIcon },
  { label: "Quotations", icon: DocumentIcon },
  { label: "Shipments", icon: TruckIcon },
  { label: "Payments", icon: WalletIcon },
] as const;

export const ARTICLES: readonly HelpArticle[] = [
  {
    id: "register-supplier",
    category: "Getting started",
    question: "How do I register as an ARB supplier?",
    answer:
      "Use Become a supplier to enter your country and business information, choose your goods or service categories, and attach the requested documents. ARB reviews the application before enabling transactional access.",
  },
  {
    id: "revise-quotation",
    category: "Quotations",
    question: "Can I revise a submitted quotation?",
    answer:
      "A submitted quote stays in your history. Open the RFQ and use Revise quotation to prepare a new revision for buyer review. Existing purchase orders keep their released terms.",
  },
  {
    id: "request-order-change",
    category: "Orders",
    question: "How do I request a price or quantity change?",
    answer:
      "Open the purchase order and choose Request a change. Enter the affected item, proposed value and reason. The released PO remains valid until ARB approves and publishes an amendment.",
  },
  {
    id: "partial-shipment",
    category: "Shipments",
    question: "Can I dispatch an order in parts?",
    answer:
      "Yes. Create a shipment against the available order quantity. Each shipment has its own tracking and packing details. Received and accepted quantities are confirmed separately by ARB.",
  },
  {
    id: "payment-status",
    category: "Payments",
    question: "What is the difference between posted and bank confirmed?",
    answer:
      "An ERP payment posting records the payment in the accounts. Bank confirmation is separate evidence of settlement. The portal shows these states separately when confirmation is available.",
  },
  {
    id: "currency-balances",
    category: "Accounts",
    question: "Why are my balances shown in separate currencies?",
    answer:
      "Each statement has one currency and company scope. Foreign currency amounts are not added to INR totals. Select the corresponding supplier context to review that account.",
  },
  {
    id: "service-completion",
    category: "Services",
    question: "How do service suppliers confirm completion?",
    answer:
      "Open Service milestones, select a deliverable, attach completion evidence and submit it. The ARB service owner reviews and accepts the milestone before invoice matching, subject to the agreed terms.",
  },
  {
    id: "team-access",
    category: "Team access",
    question: "Can my colleagues access the portal?",
    answer:
      "A supplier administrator can invite team members and assign catalogue, sales, dispatch or finance access. A user may belong to several suppliers, but access is always scoped to the selected supplier.",
  },
];
