import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import { StarIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import type {
  PoFeedbackValues,
  PoPermissions,
  PurchaseOrderItem,
} from "@/features/purchase-order/types";
import { cn } from "@/utils/cn";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { useState, type FC } from "react";

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

interface PoFeedbackCardProps {
  po: PurchaseOrderItem;
  permissions: PoPermissions;
  busy: boolean;
  onSubmit: (values: PoFeedbackValues) => void;
  delay?: number;
}

const Stars: FC<{
  value: number;
  onChange?: (value: number) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled }) => (
  <div
    role={onChange ? "radiogroup" : "img"}
    aria-label={onChange ? "Rating" : `${value} out of 5`}
    className="flex gap-1"
  >
    {LABELS.map((label, index) => {
      const score = index + 1;
      const filled = score <= value;
      const star = (
        <span
          aria-hidden="true"
          className={cn(
            "text-2xl leading-none transition-transform",
            filled ? "text-warning-muted" : "text-border",
          )}
        >
          <StarIcon />
        </span>
      );
      return onChange ? (
        <button
          key={label}
          type="button"
          role="radio"
          aria-checked={value === score}
          aria-label={`${score} – ${label}`}
          disabled={disabled}
          onClick={() => onChange(score)}
          className="rounded hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50"
        >
          {star}
        </button>
      ) : (
        <span key={label}>{star}</span>
      );
    })}
  </div>
);

const PoFeedbackCard: FC<PoFeedbackCardProps> = ({
  po,
  permissions,
  busy,
  onSubmit,
  delay,
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  if (po.status !== "completed") return null;

  return (
    <RecordSectionCard
      id="po-feedback"
      title="Rate this buyer"
      description="Private feedback on communication, payment and process."
      delay={delay}
    >
      {po.feedback ? (
        <div className="space-y-2">
          <Stars value={po.feedback.rating} />
          <p className="text-sm text-foreground">
            {LABELS[po.feedback.rating - 1]}
            {po.feedback.comment && ` — “${po.feedback.comment}”`}
          </p>
          <p className="text-xs text-secondary-text">
            Sent {formatIstDateTime(po.feedback.at)}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Stars value={rating} onChange={setRating} disabled={busy} />
            {rating > 0 && (
              <span className="text-sm text-secondary-text">
                {LABELS[rating - 1]}
              </span>
            )}
          </div>
          <TextAreaField
            label="Comment (optional)"
            rows={3}
            maxLength={500}
            showCount
            value={comment}
            disabled={busy}
            onChange={(event) => setComment(event.target.value)}
          />
          <Button
            disabled={rating === 0 || !permissions.canRate}
            loading={busy}
            onClick={() => onSubmit({ rating, comment })}
          >
            Send feedback
          </Button>
        </div>
      )}
    </RecordSectionCard>
  );
};

export default PoFeedbackCard;
