import { CheckCircleIcon, CloseIcon } from "@/assets/icons/icons";
import AnimatedHeight from "@/components/common/AnimatedHeight";
import RecordChoiceCards from "@/components/record/RecordChoiceCards";
import RecordField from "@/components/record/RecordField";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import TextAreaField from "@/components/ui/TextAreaField";
import {
  HELP_LIMITS,
  HELP_NO_REASON_OPTIONS,
} from "@/features/help-centre/constants";
import type {
  HelpArticle,
  HelpFeedbackEntry,
  HelpFeedbackValues,
  HelpNoReason,
  HelpVote,
} from "@/features/help-centre/types";
import {
  helpfulPercent,
  noReasonLabel,
  validateHelpFeedback,
} from "@/features/help-centre/utils";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { cn } from "@/utils/cn";
import { useState, type FC, type SyntheticEvent } from "react";

interface HelpFeedbackCardProps {
  article: HelpArticle;
  entry: HelpFeedbackEntry | undefined;
  onSave: (entry: Omit<HelpFeedbackEntry, "at">) => Promise<HelpFeedbackEntry>;
  onClear: () => void;
  delay?: number;
}

const EMPTY: HelpFeedbackValues = { reason: "", comment: "" };

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message
    ? `${error.message} Your answer wasn't saved — try again.`
    : "We couldn't save your answer. Try again.";

const HelpFeedbackCard: FC<HelpFeedbackCardProps> = ({
  article,
  entry,
  onSave,
  onClear,
  delay,
}) => {
  const online = useOnlineStatus();
  const [editing, setEditing] = useState(false);
  const [askWhy, setAskWhy] = useState(false);
  const [values, setValues] = useState<HelpFeedbackValues>(EMPTY);
  const [errors, setErrors] = useState<
    Partial<Record<keyof HelpFeedbackValues, string>>
  >({});
  const [busy, setBusy] = useState<HelpVote | null>(null);
  const [error, setError] = useState<string | null>(null);

  const answered = !!entry && !editing;
  const percent = helpfulPercent(article, entry?.vote);

  const reset = () => {
    setAskWhy(false);
    setValues(EMPTY);
    setErrors({});
    setError(null);
  };

  const save = async (next: Omit<HelpFeedbackEntry, "at">) => {
    if (busy) return;
    setBusy(next.vote);
    setError(null);
    try {
      await onSave(next);
      setEditing(false);
      reset();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const handleNo = () => {
    setError(null);
    setAskWhy(true);
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateHelpFeedback(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    void save({
      vote: "no",
      reason: values.reason as HelpNoReason,
      comment: values.comment.trim() || undefined,
    });
  };

  const update = <K extends keyof HelpFeedbackValues>(
    key: K,
    value: HelpFeedbackValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  return (
    <RecordSectionCard
      title="Was this guide helpful?"
      description={
        percent === null
          ? undefined
          : `${percent}% of suppliers found this helpful`
      }
      delay={delay}
    >
      {answered ? (
        <div
          role="status"
          className="animate-fade-up flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2 text-sm text-foreground">
            <CheckCircleIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-success-icon"
            />
            <span>
              {entry.vote === "yes"
                ? "Thanks — glad it helped."
                : `Thanks for telling us (${noReasonLabel(entry.reason).toLowerCase()}). We'll use it to improve this guide.`}
            </span>
          </p>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="ghost"
              className="h-9 px-3 text-xs"
              onClick={() => {
                reset();
                setEditing(true);
              }}
            >
              Change my answer
            </Button>
            <Button
              variant="ghost"
              className="h-9 px-3 text-xs"
              onClick={onClear}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!online && (
            <p className="text-sm text-secondary-text">
              You're offline. Reconnect to send feedback.
            </p>
          )}

          <div
            role="group"
            aria-label="Was this guide helpful?"
            className="flex flex-wrap gap-2"
          >
            <Button
              variant={entry?.vote === "yes" ? "primary" : "secondary"}
              aria-pressed={entry?.vote === "yes"}
              loading={busy === "yes"}
              disabled={!online || busy !== null}
              onClick={() => void save({ vote: "yes" })}
              className="min-w-28"
            >
              Yes, it helped
            </Button>
            <Button
              variant={askWhy || entry?.vote === "no" ? "primary" : "secondary"}
              aria-pressed={askWhy}
              aria-expanded={askWhy}
              aria-controls="help-feedback-why"
              disabled={!online || busy !== null}
              onClick={handleNo}
              className="min-w-28"
            >
              No
            </Button>
            {editing && (
              <Button
                variant="ghost"
                disabled={busy !== null}
                onClick={() => {
                  reset();
                  setEditing(false);
                }}
              >
                Keep my answer
              </Button>
            )}
          </div>

          {error && !askWhy && (
            <Alert className="animate-fade-up">{error}</Alert>
          )}

          <AnimatedHeight open={askWhy}>
            <form
              id="help-feedback-why"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4 pt-1"
            >
              <RecordField id="help-feedback-reason" error={errors.reason}>
                <RecordChoiceCards
                  label="What went wrong?"
                  value={values.reason as HelpNoReason}
                  options={HELP_NO_REASON_OPTIONS}
                  disabled={busy !== null}
                  onChange={(value) => update("reason", value)}
                />
              </RecordField>

              <RecordField id="help-feedback-comment" error={errors.comment}>
                <TextAreaField
                  label={
                    values.reason === "other"
                      ? "Tell us more *"
                      : "Anything else? (optional)"
                  }
                  rows={3}
                  maxLength={HELP_LIMITS.maxComment}
                  showCount
                  value={values.comment}
                  disabled={busy !== null}
                  placeholder="e.g. The Request a change button isn't on my order."
                  onChange={(event) => update("comment", event.target.value)}
                />
              </RecordField>

              {error && <Alert className="animate-fade-up">{error}</Alert>}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="ghost"
                  disabled={busy !== null}
                  onClick={reset}
                >
                  <CloseIcon aria-hidden="true" className="size-4" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={busy === "no"}
                  disabled={!online}
                  className={cn(busy === "no" && "cursor-wait")}
                >
                  Send feedback
                </Button>
              </div>
            </form>
          </AnimatedHeight>
        </div>
      )}
    </RecordSectionCard>
  );
};

export default HelpFeedbackCard;
