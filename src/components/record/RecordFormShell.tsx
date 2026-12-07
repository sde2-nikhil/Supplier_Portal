import type { RecordError } from "@/components/record/types";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { type FC, type ReactNode, type SyntheticEvent } from "react";

interface RecordFormShellProps {
  dirty: boolean;
  busy: boolean;
  uploading?: boolean;
  error: RecordError | null;
  onReload?: () => void;
  onSubmit: (allowNavigation: () => void) => void;
  onCancel: () => void;
  submitLabel: string;
  submitIcon?: ReactNode;
  submitDisabled?: boolean;
  footerNote?: ReactNode;
  leaveTitle?: string;
  leaveDescription?: string;
  children: ReactNode;
}

const RecordFormShell: FC<RecordFormShellProps> = ({
  dirty,
  busy,
  uploading = false,
  error,
  onReload,
  onSubmit,
  onCancel,
  submitLabel,
  submitIcon,
  submitDisabled = false,
  footerNote,
  leaveTitle = "Discard your changes?",
  leaveDescription = "What you entered on this page will be lost.",
  children,
}) => {
  const guard = useUnsavedChangesGuard(dirty && !busy);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || uploading) return;
    onSubmit(guard.allowNavigation);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {error && (
        <Alert className="animate-fade-up">
          {error.message}
          {error.stale && onReload && (
            <button
              type="button"
              onClick={onReload}
              className="ml-2 font-medium underline"
            >
              Reload
            </button>
          )}
        </Alert>
      )}

      {children}

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-col gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-sm text-secondary-text">{footerNote}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={busy}
            disabled={submitDisabled || uploading}
          >
            {submitIcon}
            {uploading ? "Uploading…" : submitLabel}
          </Button>
        </div>
      </div>

      <LeaveConfirmDialog
        open={guard.blocked}
        onStay={guard.stay}
        onLeave={guard.leave}
        title={leaveTitle}
        description={leaveDescription}
        note="Nothing has been sent yet."
      />
    </form>
  );
};

export default RecordFormShell;
