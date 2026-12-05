import Modal from "@/components/modal/Modal";
import ModalLayout from "@/components/modal/ModalLayout";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  confirmDisabled?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}

const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  confirmDisabled = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) => (
  <Modal open={open} onClose={loading ? () => {} : onCancel} ariaLabel={title}>
    <ModalLayout
      size="sm"
      title={title}
      description={description}
      onClose={onCancel}
      closeLabel={cancelLabel}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
            autoFocus
          >
            {cancelLabel}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={confirmDisabled}
            loading={loading}
            className={cn(
              tone === "danger" &&
                "border-danger bg-danger text-white hover:bg-surface hover:text-danger",
            )}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      {children}
    </ModalLayout>
  </Modal>
);

export default ConfirmDialog;
