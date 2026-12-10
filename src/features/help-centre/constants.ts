import {
  BagIcon,
  BuildingIcon,
  ChatIcon,
  CubeIcon,
  DocumentIcon,
  ReceiptIcon,
  ReturnIcon,
  SettingsIcon,
  TruckIcon,
  WalletIcon,
} from "@/assets/icons/icons";
import type { RecordChoiceOption } from "@/components/record/RecordChoiceCards";
import { APP_ROUTES } from "@/constants/routes";
import type {
  HelpArticle,
  HelpNoReason,
  HelpTopic,
} from "@/features/help-centre/types";

const BUSINESS_PROFILE_URL = `${APP_ROUTES.settings}?tab=business-profile`;

export const HELP_CONTACT_ANCHOR = "contact-support";

export const HELP_LIST_ERROR =
  "We couldn't load help articles. Check your connection and try again.";

export const HELP_ARTICLE_ERROR =
  "We couldn't load this guide. Check your connection and try again.";

export const HELP_LIMITS = {
  maxQuery: 100,
  minWord: 2,
  maxRecent: 5,
  minComment: 10,
  maxComment: 300,
  contextArticles: 3,
  searchSuggestions: 3,
  wordsPerMinute: 200,
} as const;

export const HELP_TOPICS: readonly HelpTopic[] = [
  {
    id: "getting-started",
    label: "Getting started",
    description: "Registration, business profile and your first steps.",
    icon: BuildingIcon,
    supportCategory: "onboarding",
    screen: { label: "Business profile", to: BUSINESS_PROFILE_URL },
  },
  {
    id: "catalogue",
    label: "Catalogue",
    description: "Listings, bulk uploads and approval.",
    icon: CubeIcon,
    supportCategory: "catalogue",
    screen: { label: "Catalogue", to: APP_ROUTES.catalogue },
  },
  {
    id: "quotations",
    label: "Quotations",
    description: "Answering RFQs, revisions and counter-offers.",
    icon: DocumentIcon,
    supportCategory: "quotation",
    screen: { label: "RFQs & quotations", to: APP_ROUTES.rfqs },
  },
  {
    id: "orders",
    label: "Purchase orders",
    description: "Accepting, declining and changing orders.",
    icon: BagIcon,
    supportCategory: "order",
    screen: { label: "Purchase orders", to: APP_ROUTES.purchaseOrders },
  },
  {
    id: "shipments",
    label: "Shipments",
    description: "Dispatch, tracking, delays and customs.",
    icon: TruckIcon,
    supportCategory: "shipment",
    screen: { label: "Shipments", to: APP_ROUTES.shipments },
  },
  {
    id: "invoices",
    label: "Invoices",
    description: "Submitting, re-issuing and payment status.",
    icon: ReceiptIcon,
    supportCategory: "invoice",
    screen: { label: "Invoices", to: APP_ROUTES.invoices },
  },
  {
    id: "returns",
    label: "Returns",
    description: "Claims, credit notes, replacements and CAPA.",
    icon: ReturnIcon,
    supportCategory: "return",
    screen: { label: "Returns", to: APP_ROUTES.returns },
  },
  {
    id: "accounts",
    label: "Payments & statement",
    description: "Ledger, balances and reconciliation.",
    icon: WalletIcon,
    supportCategory: "account_statement",
    screen: { label: "Account statement", to: APP_ROUTES.accountStatement },
  },
  {
    id: "support",
    label: "Support tickets",
    description: "Raising, following up and escalating tickets.",
    icon: ChatIcon,
    supportCategory: "portal_issue",
    screen: { label: "Support tickets", to: APP_ROUTES.support },
  },
  {
    id: "team",
    label: "Team & settings",
    description: "Colleagues, bank accounts, alerts and brand access.",
    icon: SettingsIcon,
    supportCategory: "onboarding",
    screen: { label: "Business settings", to: APP_ROUTES.settings },
  },
];

export const HELP_ARTICLES: readonly HelpArticle[] = [
  // Getting started
  {
    id: "register-supplier",
    topic: "getting-started",
    question: "How do I register as an ARB supplier?",
    summary:
      "Use Become a supplier to enter your country and business information, choose your goods or service categories, and attach the requested documents. ARB reviews the application before enabling transactional access.",
    steps: [
      "Open the portal home page and choose Become a supplier.",
      "Verify your mobile number with the one-time code we send you.",
      "Enter your business details, registered address and tax numbers.",
      "Choose the goods or service categories you supply.",
      "Attach the requested documents and submit the application.",
    ],
    tips: [
      {
        tone: "info",
        title: "Review time",
        text: "Most applications are reviewed within 3 working days. You can sign in and complete your profile while you wait.",
      },
    ],
    keywords: ["signup", "sign up", "onboarding", "become a supplier", "kyc"],
    action: { label: "Open business profile", to: BUSINESS_PROFILE_URL },
    related: ["complete-profile", "team-access"],
    popular: true,
    faq: true,
    updatedAt: "2026-11-18",
    votes: { yes: 212, no: 14 },
  },
  {
    id: "complete-profile",
    topic: "getting-started",
    question: "What do I need to complete my business profile?",
    summary:
      "A complete profile has your legal name, tax numbers, at least one registered address and a verified bank account. Incomplete profiles can still quote, but ARB can't release payments until the bank account is verified.",
    steps: [
      "Open Business settings and select the Business Profile tab.",
      "Check your legal name and tax numbers match your registration documents.",
      "Add your registered and dispatch addresses under Addresses.",
      "Add a bank account under Bank accounts and upload a cancelled cheque or bank letter.",
    ],
    tips: [
      {
        tone: "warning",
        title: "Payments need a verified bank account",
        text: "ARB finance verifies new bank accounts before the first payment. Changing your bank account starts the check again.",
      },
    ],
    keywords: ["profile", "address", "gst", "tax", "bank", "verify"],
    action: { label: "Open business settings", to: BUSINESS_PROFILE_URL },
    related: ["bank-account", "register-supplier"],
    updatedAt: "2026-11-20",
    votes: { yes: 96, no: 11 },
  },

  // Catalogue
  {
    id: "catalogue-bulk-upload",
    topic: "catalogue",
    question: "How do I add many products to my catalogue at once?",
    summary:
      "Use Bulk upload on the Catalogue page. Download the template, fill one row per product and upload it. Rows with errors are listed so you can fix them without re-uploading the whole file.",
    steps: [
      "Open Catalogue and choose Bulk upload.",
      "Download the template and fill one row per product.",
      "Upload the completed file and wait for the check to finish.",
      "Fix any rows that are flagged, then submit the listings for review.",
    ],
    keywords: [
      "bulk",
      "upload",
      "excel",
      "csv",
      "template",
      "products",
      "listing",
    ],
    action: { label: "Open catalogue", to: APP_ROUTES.catalogue },
    related: ["catalogue-approval"],
    updatedAt: "2026-10-30",
    votes: { yes: 74, no: 9 },
  },
  {
    id: "catalogue-approval",
    topic: "catalogue",
    question: "Why is my listing still under review?",
    summary:
      "New and edited listings are checked by the ARB catalogue team before buyers can see them. Most reviews finish within 2 working days; listings with missing images or specifications take longer.",
    steps: [
      "Open Catalogue and filter by the Under review status.",
      "Open the listing to see any notes from the catalogue team.",
      "If changes were requested, edit the listing and submit it again.",
    ],
    tips: [
      {
        tone: "info",
        title: "Editing restarts the review",
        text: "Changing a live listing sends it back for review. The previous version stays visible to buyers until the change is approved.",
      },
    ],
    keywords: ["review", "approval", "pending", "listing", "rejected"],
    action: { label: "Open catalogue", to: APP_ROUTES.catalogue },
    related: ["catalogue-bulk-upload"],
    faq: true,
    updatedAt: "2026-11-02",
    votes: { yes: 58, no: 12 },
  },

  // Quotations
  {
    id: "submit-quotation",
    topic: "quotations",
    question: "How do I respond to an RFQ?",
    summary:
      "Open the RFQ, check the requirement and deadline, then choose Submit quotation. Enter your unit prices, lead time and validity, attach any datasheets and submit before the deadline.",
    steps: [
      "Open RFQs & quotations and select the request.",
      "Read the requirement, quantities and delivery location.",
      "Choose Submit quotation and enter prices, lead time and validity.",
      "Attach datasheets or certificates if the buyer asked for them.",
      "Review the totals and submit before the deadline shown on the RFQ.",
    ],
    tips: [
      {
        tone: "warning",
        title: "Deadlines are in IST",
        text: "RFQ deadlines are shown in Indian Standard Time. Quotations can't be submitted once the deadline passes.",
      },
    ],
    keywords: ["rfq", "quote", "bid", "tender", "enquiry", "price"],
    action: { label: "Open RFQs", to: APP_ROUTES.rfqs },
    related: ["revise-quotation", "counter-offer"],
    popular: true,
    updatedAt: "2026-12-01",
    votes: { yes: 305, no: 21 },
  },
  {
    id: "revise-quotation",
    topic: "quotations",
    question: "Can I revise a submitted quotation?",
    summary:
      "A submitted quote stays in your history. Open the RFQ and use Revise quotation to prepare a new revision for buyer review. Existing purchase orders keep their released terms.",
    steps: [
      "Open the RFQ from RFQs & quotations.",
      "Choose Revise quotation — your last submission is copied in.",
      "Change the prices or terms and add a short note explaining why.",
      "Submit the revision. The buyer sees every revision in order.",
    ],
    keywords: ["revise", "revision", "edit quote", "change price"],
    action: { label: "Open RFQs", to: APP_ROUTES.rfqs },
    related: ["submit-quotation", "counter-offer"],
    faq: true,
    updatedAt: "2026-11-25",
    votes: { yes: 141, no: 8 },
  },
  {
    id: "counter-offer",
    topic: "quotations",
    question: "What happens when the buyer sends a counter-offer?",
    summary:
      "The RFQ shows the buyer's proposed price and terms next to yours. You can accept the counter-offer, or revise your quotation with a different offer before the response deadline.",
    steps: [
      "Open the RFQ — a counter-offer card shows what the buyer proposed.",
      "Compare it with your last quotation.",
      "Accept it, or revise your quotation with a new offer.",
    ],
    keywords: ["counter", "negotiation", "buyer offer"],
    action: { label: "Open RFQs", to: APP_ROUTES.rfqs },
    related: ["revise-quotation"],
    updatedAt: "2026-11-25",
    votes: { yes: 67, no: 6 },
  },

  // Orders
  {
    id: "accept-order",
    topic: "orders",
    question: "How do I accept or decline a purchase order?",
    summary:
      "Open the purchase order and choose Accept or Decline. Accepting confirms the price, quantity and delivery date. If you decline, you must give a reason so the buyer can re-source.",
    steps: [
      "Open Purchase orders and select an order waiting for your response.",
      "Check the line items, prices and delivery date.",
      "Choose Accept purchase order to confirm it, or Decline with a reason.",
    ],
    tips: [
      {
        tone: "info",
        title: "Need different terms?",
        text: "Don't decline — use Request a change instead, so the order stays with you while ARB reviews it.",
      },
    ],
    keywords: ["po", "accept", "decline", "reject order", "confirm order"],
    action: { label: "Open purchase orders", to: APP_ROUTES.purchaseOrders },
    related: ["request-order-change", "partial-shipment"],
    popular: true,
    updatedAt: "2026-11-28",
    votes: { yes: 188, no: 10 },
  },
  {
    id: "request-order-change",
    topic: "orders",
    question: "How do I request a price or quantity change?",
    summary:
      "Open the purchase order and choose Request a change. Enter the affected item, proposed value and reason. The released PO remains valid until ARB approves and publishes an amendment.",
    steps: [
      "Open the purchase order.",
      "Choose Request a change.",
      "Pick what to change — delivery date, quantity or unit price — and enter the new value.",
      "Explain the reason and submit. You'll be notified when ARB responds.",
    ],
    keywords: [
      "change",
      "amendment",
      "price change",
      "quantity",
      "delivery date",
    ],
    action: { label: "Open purchase orders", to: APP_ROUTES.purchaseOrders },
    related: ["accept-order"],
    popular: true,
    faq: true,
    updatedAt: "2026-11-28",
    votes: { yes: 133, no: 17 },
  },

  // Shipments
  {
    id: "partial-shipment",
    topic: "shipments",
    question: "Can I dispatch an order in parts?",
    summary:
      "Yes. Create a shipment against the available order quantity. Each shipment has its own tracking and packing details. Received and accepted quantities are confirmed separately by ARB.",
    steps: [
      "Open the purchase order and choose Create shipment notice.",
      "Enter the quantity you're dispatching now for each line.",
      "Add the carrier, tracking number and packing documents.",
      "Submit. Repeat for the next part when it's ready.",
    ],
    keywords: ["partial", "split", "asn", "dispatch", "shipment notice"],
    action: { label: "Open shipments", to: APP_ROUTES.shipments },
    related: ["shipment-delay", "accept-order"],
    faq: true,
    updatedAt: "2026-11-21",
    votes: { yes: 120, no: 7 },
  },
  {
    id: "shipment-delay",
    topic: "shipments",
    question: "How do I report a shipment delay?",
    summary:
      "Open the shipment and choose Report a delay. Give the new expected delivery date and the reason. The buyer is notified straight away, which avoids late-delivery penalties being applied without context.",
    steps: [
      "Open Shipments and select the shipment.",
      "Choose Report a delay.",
      "Enter the new expected date and the reason, then submit.",
      "Keep posting tracking updates until it's delivered.",
    ],
    tips: [
      {
        tone: "warning",
        title: "Report early",
        text: "Delays reported after the original delivery date may still count towards your on-time score.",
      },
    ],
    keywords: ["late", "delay", "eta", "tracking", "update"],
    action: { label: "Open shipments", to: APP_ROUTES.shipments },
    related: ["customs-query", "partial-shipment"],
    popular: true,
    updatedAt: "2026-12-03",
    votes: { yes: 97, no: 5 },
  },
  {
    id: "customs-query",
    topic: "shipments",
    question: "Customs has asked a question about my shipment. What do I do?",
    summary:
      "The shipment shows a customs query with what is needed. Choose Reply to customs, answer the question and attach the requested documents. Clearance continues once the broker accepts the reply.",
    steps: [
      "Open the shipment — the customs card shows the open query.",
      "Choose Reply to customs.",
      "Answer the question and attach invoices, certificates or permits as asked.",
    ],
    keywords: ["customs", "clearance", "broker", "import", "hs code"],
    action: { label: "Open shipments", to: APP_ROUTES.shipments },
    related: ["shipment-delay"],
    updatedAt: "2026-11-14",
    votes: { yes: 44, no: 6 },
  },

  // Invoices
  {
    id: "submit-invoice",
    topic: "invoices",
    question: "How do I submit an invoice?",
    summary:
      "Invoices are raised against a purchase order. Open the order and choose Submit invoice, or use New invoice on the Invoices page and pick the order. The quantities you can bill are limited to what ARB has received.",
    steps: [
      "Open the purchase order, or go to Invoices and choose New invoice.",
      "Pick the lines and quantities you're billing.",
      "Enter your invoice number and date, and attach the invoice PDF.",
      "Submit. ARB finance matches it against the order and goods receipt.",
    ],
    keywords: ["invoice", "bill", "billing", "einvoice", "gst invoice"],
    action: { label: "Open invoices", to: APP_ROUTES.invoices },
    related: ["invoice-rejected", "payment-status"],
    popular: true,
    updatedAt: "2026-11-30",
    votes: { yes: 176, no: 13 },
  },
  {
    id: "invoice-rejected",
    topic: "invoices",
    question: "My invoice was rejected. How do I fix it?",
    summary:
      "Open the invoice to see why ARB finance rejected it. Choose Re-issue invoice, correct the details and attach the corrected PDF. The new invoice replaces the rejected one in the payment queue.",
    steps: [
      "Open Invoices and filter by Rejected.",
      "Open the invoice and read the rejection reason.",
      "Choose Re-issue invoice and correct the details.",
      "Attach the corrected invoice PDF and submit.",
    ],
    keywords: ["rejected", "reissue", "re-issue", "mismatch", "credit"],
    action: { label: "Open invoices", to: APP_ROUTES.invoices },
    related: ["submit-invoice"],
    updatedAt: "2026-11-30",
    votes: { yes: 82, no: 9 },
  },

  // Returns
  {
    id: "respond-return",
    topic: "returns",
    question: "How do I respond to a return claim?",
    summary:
      "Open the return case and choose Respond to the claim. You can accept it and settle with a credit note or a replacement, or dispute it with evidence. Respond before the deadline shown on the case.",
    steps: [
      "Open Returns and select the case.",
      "Review the claim, photos and quantities.",
      "Choose Respond to the claim and pick credit note, replacement or dispute.",
      "Complete the settlement step, then add a root cause and corrective action if asked.",
    ],
    tips: [
      {
        tone: "warning",
        title: "Missed deadlines",
        text: "If you don't respond in time, ARB may settle the claim with a debit note against your next payment.",
      },
    ],
    keywords: [
      "return",
      "claim",
      "rejection",
      "credit note",
      "replacement",
      "dispute",
      "capa",
    ],
    action: { label: "Open returns", to: APP_ROUTES.returns },
    related: ["payment-status"],
    popular: true,
    faq: true,
    updatedAt: "2026-12-09",
    votes: { yes: 91, no: 12 },
  },

  // Accounts
  {
    id: "payment-status",
    topic: "accounts",
    question: "What is the difference between posted and bank confirmed?",
    summary:
      "An ERP payment posting records the payment in the accounts. Bank confirmation is separate evidence of settlement. The portal shows these states separately when confirmation is available.",
    steps: [
      "Open Account statement and find the payment.",
      "Open the transaction to see its posting and bank details.",
      "If money hasn't arrived 3 working days after bank confirmation, confirm receipt or raise a query from the transaction.",
    ],
    keywords: ["payment", "posted", "bank", "utr", "settlement", "paid"],
    action: {
      label: "Open account statement",
      to: APP_ROUTES.accountStatement,
    },
    related: ["reconcile-balance", "currency-balances"],
    popular: true,
    faq: true,
    updatedAt: "2026-12-09",
    votes: { yes: 158, no: 19 },
  },
  {
    id: "reconcile-balance",
    topic: "accounts",
    question: "My balance doesn't match my books. How do I reconcile?",
    summary:
      "Start a reconciliation from the Account statement. Confirm the balance if it matches, or report the difference with the items you think are missing. ARB finance replies with a proposal you can accept or escalate.",
    steps: [
      "Open Account statement and choose Reconciliations.",
      "Start a new reconciliation for the period and company.",
      "Confirm the balance, or report a difference and list the items.",
      "Review ARB's proposal — accept it, or decline and escalate.",
      "Accepted adjustments are posted to your ledger.",
    ],
    keywords: ["reconciliation", "mismatch", "balance", "difference", "ledger"],
    action: { label: "Open reconciliations", to: APP_ROUTES.reconciliations },
    related: ["payment-status", "currency-balances"],
    updatedAt: "2026-12-09",
    votes: { yes: 63, no: 7 },
  },
  {
    id: "currency-balances",
    topic: "accounts",
    question: "Why are my balances shown in separate currencies?",
    summary:
      "Each statement has one currency and company scope. Foreign currency amounts are not added to INR totals. Select the corresponding supplier context to review that account.",
    steps: [
      "Open Account statement.",
      "Use the currency filter to switch between statements.",
      "Switch supplier context from the top bar if the account belongs to another business.",
    ],
    keywords: ["currency", "usd", "inr", "fx", "exchange"],
    action: {
      label: "Open account statement",
      to: APP_ROUTES.accountStatement,
    },
    related: ["payment-status"],
    faq: true,
    updatedAt: "2026-10-12",
    votes: { yes: 49, no: 4 },
  },

  // Support
  {
    id: "raise-ticket",
    topic: "support",
    question: "How do support tickets work?",
    summary:
      "Raise a ticket from any record or from Support tickets. It goes to the team that owns the topic, with a reply target based on the priority you choose. You'll see every reply in the ticket conversation.",
    steps: [
      "Choose Raise a ticket — or Ask a question on an order, invoice or shipment so the reference is filled in.",
      "Pick the category and how urgent it is.",
      "Describe the problem and attach screenshots if they help.",
      "Reply in the ticket when support asks for more information.",
      "Confirm the fix when it's resolved, or reopen it within 14 days.",
    ],
    tips: [
      {
        tone: "info",
        title: "Reply targets",
        text: "Urgent: 4 hours · High: 1 day · Normal: 2 days. You can escalate to a team lead if the target passes.",
      },
    ],
    keywords: ["ticket", "support", "contact", "help desk", "complaint"],
    action: { label: "Open support tickets", to: APP_ROUTES.support },
    related: ["escalate-ticket"],
    faq: true,
    updatedAt: "2026-12-08",
    votes: { yes: 87, no: 5 },
  },
  {
    id: "escalate-ticket",
    topic: "support",
    question: "Support hasn't replied. Can I escalate?",
    summary:
      "Yes — once a ticket passes its reply target, Escalate ticket appears on it. A team lead is asked to reply within 4 hours. Each ticket can be escalated once.",
    steps: [
      "Open the ticket from Support tickets.",
      "If the reply target has passed, choose Escalate ticket.",
      "Explain why it's urgent and submit.",
    ],
    keywords: ["escalate", "no reply", "overdue", "team lead", "urgent"],
    action: { label: "Open support tickets", to: APP_ROUTES.support },
    related: ["raise-ticket"],
    updatedAt: "2026-12-08",
    votes: { yes: 39, no: 3 },
  },

  // Team & settings
  {
    id: "team-access",
    topic: "team",
    question: "Can my colleagues access the portal?",
    summary:
      "A supplier administrator can invite team members and assign catalogue, sales, dispatch or finance access. A user may belong to several suppliers, but access is always scoped to the selected supplier.",
    steps: [
      "Open Business settings and select Team members.",
      "Choose Invite and enter your colleague's name and mobile number.",
      "Pick the access they need and send the invite.",
    ],
    keywords: ["team", "user", "colleague", "invite", "role", "permission"],
    action: {
      label: "Open team members",
      to: `${APP_ROUTES.settings}?tab=team-members`,
    },
    related: ["notification-preferences"],
    faq: true,
    updatedAt: "2026-11-05",
    votes: { yes: 77, no: 6 },
  },
  {
    id: "bank-account",
    topic: "team",
    question: "How do I change the bank account for payments?",
    summary:
      "Add the new account under Business settings → Bank accounts and upload proof. ARB finance verifies it before switching payments. Payments already scheduled still go to the old account.",
    steps: [
      "Open Business settings and select Bank accounts.",
      "Add the new account and upload a cancelled cheque or bank letter.",
      "Wait for verification — you'll be notified when it's approved.",
      "Set it as the primary account.",
    ],
    tips: [
      {
        tone: "warning",
        title: "Beware of fraud",
        text: "ARB will never ask you to change bank details by email or phone. Only changes made in the portal are accepted.",
      },
    ],
    keywords: ["bank", "account", "ifsc", "payment details", "change bank"],
    action: {
      label: "Open bank accounts",
      to: `${APP_ROUTES.settings}?tab=bank-accounts`,
    },
    related: ["complete-profile", "payment-status"],
    updatedAt: "2026-11-11",
    votes: { yes: 52, no: 4 },
  },
  {
    id: "notification-preferences",
    topic: "team",
    question: "How do I choose which alerts I get?",
    summary:
      "Open My profile → Notification preferences. Choose in-app, email or SMS for RFQs, orders, shipments, finance and support updates. Critical security alerts are always sent.",
    steps: [
      "Open My profile from your avatar in the top bar.",
      "Go to Notification preferences.",
      "Switch channels on or off for each area and save.",
    ],
    keywords: ["notifications", "alerts", "email", "sms", "preferences"],
    action: {
      label: "Open notification preferences",
      to: `${APP_ROUTES.profile}#notifications`,
    },
    related: ["team-access"],
    updatedAt: "2026-10-20",
    votes: { yes: 41, no: 2 },
  },
  {
    id: "brand-access",
    topic: "team",
    question: "How do I get access to brand tools?",
    summary:
      "Brand tools are for suppliers who own or are authorised for a brand. Request access from Business settings → Categories & brands. Once approved, Brand Register, Reports and Customer support appear in the menu.",
    steps: [
      "Open Business settings and select Categories & brands.",
      "Request brand access and attach your trademark or authorisation letter.",
      "Wait for approval — the Brands menu appears when it's granted.",
    ],
    keywords: ["brand", "trademark", "brand register", "authorisation"],
    action: {
      label: "Open categories & brands",
      to: `${APP_ROUTES.settings}?tab=categories`,
    },
    related: ["team-access"],
    updatedAt: "2026-11-16",
    votes: { yes: 33, no: 5 },
  },
];

export const HELP_SEARCH_SUGGESTIONS = [
  "revise quotation",
  "partial shipment",
  "payment",
  "credit note",
  "bank account",
] as const;

export const HELP_CONTEXT: Readonly<Record<string, readonly string[]>> = {
  tasks: ["accept-order", "respond-return", "raise-ticket"],
  catalogue: ["catalogue-bulk-upload", "catalogue-approval"],
  rfqs: ["submit-quotation", "revise-quotation", "counter-offer"],
  "purchase-orders": [
    "accept-order",
    "request-order-change",
    "partial-shipment",
  ],
  shipments: ["partial-shipment", "shipment-delay", "customs-query"],
  invoices: ["submit-invoice", "invoice-rejected", "payment-status"],
  returns: ["respond-return"],
  "account-statement": [
    "payment-status",
    "reconcile-balance",
    "currency-balances",
  ],
  support: ["raise-ticket", "escalate-ticket"],
  settings: ["team-access", "bank-account", "brand-access"],
  profile: ["notification-preferences"],
  notifications: ["notification-preferences"],
};

export const HELP_NO_REASON_OPTIONS: readonly RecordChoiceOption<HelpNoReason>[] =
  [
    {
      value: "unclear",
      label: "Steps were unclear",
      description: "I couldn't follow them",
    },
    {
      value: "not_answered",
      label: "Didn't answer my question",
      description: "I was looking for something else",
    },
    {
      value: "outdated",
      label: "Out of date",
      description: "The screen looks different",
    },
    { value: "other", label: "Something else", description: "Tell us below" },
  ];
