import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import DatePicker from "@/components/ui/DatePicker";
import FileUploadField from "@/components/ui/FileUploadField";
import TextAreaField from "@/components/ui/TextAreaField";
import type { ServiceMilestoneSubmission } from "@/features/service-milestone/types";
import { serviceMilestonesService } from "@/features/service-milestone/serviceMilestones.service";
import { CheckCircleIcon } from "@/components/ui/icons";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { getTodayIsoDate, isValidIsoDate } from "@/utils/datePicker.utils";
import {
  useEffect,
  useId,
  useState,
  type FC,
  type SyntheticEvent,
} from "react";
import type { ServiceMilestoneModalProps } from "@/components/modal/serviceMilestoneModal/types";
import { STATUS_PRESENTATION } from "@/components/modal/serviceMilestoneModal/constants";
import { MAX_FILE_SIZE } from "@/constants/file";
import ModalRecordHeader from "@/components/modal/ModalRecordHeader";
import { STACK } from "@/components/modal/constants";
import ModalDetailGrid from "@/components/modal/ModalDetailGrid";

const ServiceMilestoneModal: FC<ServiceMilestoneModalProps> = ({
  milestone,
  onClose,
  onUpdated,
}) => {
  const formId = useId();
  const canSubmit =
    milestone.status === "ready_to_submit" ||
    milestone.status === "changes_requested";
  const status =
    STATUS_PRESENTATION[milestone.status] ??
    STATUS_PRESENTATION.ready_to_submit;

  const [completionSummary, setCompletionSummary] = useState("");
  const [completionDate, setCompletionDate] = useState(getTodayIsoDate());
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCompletionSummary(milestone.completionSummary ?? "");
    setCompletionDate(getTodayIsoDate());
    setEvidenceFile(null);
    setFileError("");
    setError("");
  }, [milestone.id, milestone.completionSummary]);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const summary = completionSummary.trim();

    if (!summary || summary.length > 2000) {
      setError("Enter a completion summary of up to 2,000 characters.");
      return;
    }

    if (!isValidIsoDate(completionDate) || completionDate > getTodayIsoDate()) {
      setError("Select a valid completion date that is not in the future.");
      return;
    }

    if (!evidenceFile) {
      setError("Attach a completion evidence file.");
      return;
    }

    if (evidenceFile.size > MAX_FILE_SIZE) {
      setError("Choose an evidence file smaller than 10 MB.");
      return;
    }

    setError("");
    setBusy(true);

    const submission: ServiceMilestoneSubmission = {
      completionSummary: summary,
      completionDate,
      evidenceFileName: evidenceFile.name,
    };

    try {
      await serviceMilestonesService.submitCompletion(milestone.id, submission);
      onUpdated?.();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The milestone could not be submitted. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleEvidenceChange = (file: File | null) => {
    setFileError("");

    if (file && file.size > MAX_FILE_SIZE) {
      setEvidenceFile(null);
      setFileError("Choose an evidence file smaller than 10 MB.");
      return;
    }

    setEvidenceFile(file);
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      ariaLabel="Service milestone"
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title="Service milestone"
        eyebrow="Supplier workspace"
        size="lg"
        onClose={() => {
          if (!busy) onClose();
        }}
        footer={
          canSubmit ? (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "cancel",
                  type: "button",
                  variant: "secondary",
                  label: "Cancel",
                  disabled: busy,
                  onClick: onClose,
                },
                {
                  id: "submit",
                  type: "submit",
                  form: formId,
                  label:
                    milestone.status === "changes_requested"
                      ? "Resubmit for acceptance"
                      : "Submit for acceptance",
                  disabled: busy,
                  loading: busy,
                },
              ]}
            />
          ) : (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "close",
                  type: "button",
                  variant: "secondary",
                  label: "Close",
                  onClick: onClose,
                },
              ]}
            />
          )
        }
      >
        <div className={STACK}>
          <ModalRecordHeader
            title={milestone.id || "Milestone ID unavailable"}
            statusLabel={status.label}
            statusTone={status.tone}
          />

          <h3 className="wrap-break-word text-base font-semibold text-foreground">
            {milestone.title?.trim() || "Untitled milestone"}
          </h3>

          <ModalDetailGrid
            items={[
              {
                label: "Purchase order",
                value: milestone.purchaseOrderId,
              },
              {
                label: "Milestone value",
                value:
                  milestone.value === null
                    ? "Not specified"
                    : formatCurrency(
                        milestone.value,
                        milestone.currency || "USD",
                      ),
              },
              {
                label: "Due date",
                value: milestone.dueDate ? formatDate(milestone.dueDate) : "—",
              },
              {
                label: "Acceptance owner",
                value: milestone.acceptanceOwner || "ARB service coordinator",
              },
            ]}
          />

          {canSubmit ? (
            <ModalFormShell
              id={formId}
              onSubmit={handleSubmit}
              error={error}
              busy={busy}
              noValidate
              className="space-y-0"
            >
              <div className={STACK}>
                {milestone.status === "changes_requested" &&
                  milestone.reviewNote && (
                    <div
                      role="note"
                      className="rounded-lg border border-warning-border bg-warning-surface p-3 text-sm leading-5 text-warning-foreground sm:p-4"
                    >
                      <p className="font-medium">Changes requested</p>
                      <p className="mt-0.5 wrap-break-word">
                        {milestone.reviewNote}
                      </p>
                    </div>
                  )}

                <fieldset
                  disabled={busy}
                  className={`${STACK} min-w-0 border-0 p-0`}
                >
                  <TextAreaField
                    label="Completion summary *"
                    value={completionSummary}
                    maxLength={2000}
                    rows={4}
                    placeholder="Describe work completed and the deliverables"
                    onChange={(event) =>
                      setCompletionSummary(event.target.value)
                    }
                    showCount
                  />

                  <DatePicker
                    label="Completion date *"
                    value={completionDate}
                    maxDate={getTodayIsoDate()}
                    onChange={setCompletionDate}
                  />

                  <FileUploadField
                    label="Completion evidence / service report"
                    value={evidenceFile}
                    disabled={busy}
                    onChange={handleEvidenceChange}
                  />

                  {fileError && (
                    <p role="alert" className="-mt-1 text-sm text-danger">
                      {fileError}
                    </p>
                  )}

                  <p className="-mt-1 text-xs text-secondary-text">
                    PDF, PNG or JPG · maximum 10 MB. File selection is
                    demonstrated; nothing is uploaded.
                  </p>
                </fieldset>
              </div>
            </ModalFormShell>
          ) : (
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 sm:p-4"
            >
              {milestone.status === "accepted" ? (
                <CheckCircleIcon className="size-5 shrink-0 text-success-icon" />
              ) : (
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-2 shrink-0 rounded-full bg-info-foreground"
                />
              )}
              <p className="min-w-0 text-sm leading-5 text-secondary-text">
                {milestone.status === "accepted"
                  ? "ARB has accepted this service milestone."
                  : "Your submission is awaiting the ARB service owner’s review."}
              </p>
            </div>
          )}
        </div>
      </ModalLayout>
    </Modal>
  );
};

export default ServiceMilestoneModal;
