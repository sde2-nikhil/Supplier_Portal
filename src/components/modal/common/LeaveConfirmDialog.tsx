import Modal from "@/components/modal/Modal";
import ModalLayout from "@/components/modal/ModalLayout";
import Button from "@/components/ui/Button";
import { type FC } from "react";

interface LeaveConfirmDialogProps {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}

const LeaveConfirmDialog: FC<LeaveConfirmDialogProps> = ({
  open,
  onStay,
  onLeave,
}) => (
  <Modal open={open} onClose={onStay} ariaLabel="Discard new business?">
    <ModalLayout
      size="sm"
      title="Discard this business?"
      description="You have unsaved details. If you leave now, they will be lost."
      onClose={onStay}
      closeLabel="Keep editing"
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onStay} autoFocus>
            Keep editing
          </Button>
          <Button onClick={onLeave}>Discard and leave</Button>
        </div>
      }
    >
      <p className="text-sm text-secondary-text">
        Nothing has been saved yet. Your current workspace stays the same.
      </p>
    </ModalLayout>
  </Modal>
);

export default LeaveConfirmDialog;
