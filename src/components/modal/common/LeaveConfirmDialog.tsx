import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import { type FC } from "react";

interface LeaveConfirmDialogProps {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
  title?: string;
  description?: string;
  note?: string;
}

const LeaveConfirmDialog: FC<LeaveConfirmDialogProps> = ({
  open,
  onStay,
  onLeave,
  title = "Discard this business?",
  description = "You have unsaved details. If you leave now, they will be lost.",
  note = "Nothing has been saved yet. Your current workspace stays the same.",
}) => (
  <ConfirmDialog
    open={open}
    title={title}
    description={description}
    cancelLabel="Keep editing"
    confirmLabel="Discard and leave"
    onCancel={onStay}
    onConfirm={onLeave}
  >
    <p className="text-sm text-secondary-text">{note}</p>
  </ConfirmDialog>
);

export default LeaveConfirmDialog;
