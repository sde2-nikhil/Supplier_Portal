import RfqSectionCard from "@/features/rfq/components/RfqSectionCard";
import type {
  RfqDisplayStatus,
  RfqItem,
  RfqPermissions,
} from "@/features/rfq/types";
import { type FC } from "react";

const STEPS: Record<RfqDisplayStatus, string[]> = {
  awaiting_quote: [
    "Review the requirement and buyer documents.",
    "Prepare your price, lead time and terms. Save a draft anytime.",
    "Submit before the deadline. You can revise until it closes.",
  ],
  draft: [
    "Drafts are private — the buyer can't see them.",
    "Complete all required fields and submit before the deadline.",
    "After the deadline, unsent drafts expire automatically.",
  ],
  submitted: [
    "The buyer receives your quotation instantly.",
    "Until the deadline you can revise (creates a new revision) or withdraw.",
    "After the deadline, the buyer evaluates all offers.",
    "You'll be notified about counter-offers or the final decision.",
  ],
  under_review: [
    "The buyer is comparing offers on price, lead time and terms.",
    "Expect a counter-offer, a clarification request or a decision.",
    "Keep your quotation valid — a lapsed offer can't be awarded.",
  ],
  negotiation: [
    "Accept the target price to send a new revision instantly.",
    "Or send a revised offer with your best price and terms.",
    "Or keep your current price — the buyer decides on it as is.",
    "Reply before the response date, or the window closes.",
  ],
  awarded: [
    "A purchase order is raised against your latest revision.",
    "Accept the purchase order and confirm the delivery schedule.",
    "Create a shipment notice when goods are dispatched.",
  ],
  not_awarded: [
    "Your quotation stays in your history for reference.",
    "Download it to compare against future RFQs.",
  ],
  withdrawn: [
    "The buyer won't consider this offer.",
    "Contact the buyer if you want to quote again.",
  ],
  expired: [
    "The deadline passed without a submitted quotation.",
    "Contact the buyer if you still want to be considered.",
  ],
};

interface RfqNextStepsProps {
  rfq: RfqItem;
  permissions: RfqPermissions;
  delay?: number;
}

const RfqNextSteps: FC<RfqNextStepsProps> = ({ permissions, delay }) => (
  <RfqSectionCard title="What happens next" delay={delay}>
    <ol className="space-y-3">
      {STEPS[permissions.displayStatus].map((step, index) => (
        <li key={step} className="flex gap-3 text-sm">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-semibold text-foreground">
            {index + 1}
          </span>
          <span className="pt-0.5 text-secondary-text">{step}</span>
        </li>
      ))}
    </ol>
  </RfqSectionCard>
);

export default RfqNextSteps;
