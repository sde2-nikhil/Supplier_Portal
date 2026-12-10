import RecordCallout from "@/components/record/RecordCallout";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import {
  SUPPORT_LIMITS,
  SUPPORT_RATING_OPTIONS,
} from "@/features/support/constants";
import type {
  SupportFeedbackValues,
  SupportPermissions,
  SupportRating,
  SupportTicket,
} from "@/features/support/types";
import { ratingLabel, validateFeedback } from "@/features/support/utils";
import { formatIstDateTime } from "@/utils/deadline.utils";
import { useState, type FC } from "react";

interface SupportFeedbackCardProps {
  record: SupportTicket;
  permissions: SupportPermissions;
  busy: boolean;
  disabled: boolean;
  onSubmit: (values: SupportFeedbackValues) => Promise<boolean>;
  delay?: number;
}

const SupportFeedbackCard: FC<SupportFeedbackCardProps> = ({
  record,
  permissions,
  busy,
  disabled,
  onSubmit,
  delay,
}) => {
  const [rating, setRating] = useState<SupportRating | "">("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (record.feedback)
    return (
      <RecordSectionCard title="Your feedback" delay={delay}>
        <RecordCallout
          tone="success"
          title={`You rated this support “${ratingLabel(record.feedback.rating)}”`}
          meta={formatIstDateTime(record.feedback.at)}
        >
          {record.feedback.comment || undefined}
        </RecordCallout>
      </RecordSectionCard>
    );

  if (!permissions.canGiveFeedback) return null;

  const submit = async () => {
    const errors = validateFeedback({ rating, comment });
    const first = errors.rating ?? errors.comment;
    if (first) {
      setError(first);
      return;
    }
    await onSubmit({ rating, comment });
  };

  return (
    <RecordSectionCard
      title="How did we do?"
      description="Your rating goes to the support team lead."
      delay={delay}
    >
      <div className="space-y-4">
        <RecordChoiceCards<SupportRating | "">
          label="Rate this support"
          hideLabel
          columns={3}
          value={rating}
          options={SUPPORT_RATING_OPTIONS}
          disabled={busy || disabled}
          onChange={(value) => {
            setRating(value);
            setError(null);
          }}
        />
        <TextAreaField
          label={
            rating === "not_helpful"
              ? "What went wrong? *"
              : "Anything to add? (optional)"
          }
          rows={3}
          maxLength={SUPPORT_LIMITS.maxComment}
          showCount
          value={comment}
          disabled={busy || disabled}
          onChange={(event) => {
            setComment(event.target.value);
            setError(null);
          }}
        />
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <Button onClick={submit} loading={busy} disabled={disabled}>
            Send feedback
          </Button>
        </div>
      </div>
    </RecordSectionCard>
  );
};

export default SupportFeedbackCard;
