import type { ModalProps } from "@/components/modal/types";
import { useLayoutEffect, useRef, type FC } from "react";
import { createPortal } from "react-dom";
import lockScrollOutsideDialogs from "@/utils/dialogScrollLock";

const Modal: FC<ModalProps> = ({
  open,
  onClose,
  ariaLabel,
  children,
  closeOnBackdrop = true,
  closeOnEscape = true,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }

    const unlockPageScroll = lockScrollOutsideDialogs(dialog);
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
      unlockPageScroll();
    };
  }, [open]);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={ariaLabel}
      onCancel={(event) => {
        event.preventDefault();
        if (event.target === event.currentTarget && closeOnEscape) {
          onClose();
        }
      }}
      onClick={(event) => {
        const target = event.target;
        const clickedInsidePanel =
          target instanceof Element &&
          (target.closest(".modal-panel") !== null ||
            target.closest(".date-picker-popover") !== null);

        if (closeOnBackdrop && !clickedInsidePanel) {
          onClose();
        }
      }}
      className="modal-dialog fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip border-0 bg-transparent p-0 text-foreground"
    >
      <div
        className="
          flex min-h-full items-end justify-center p-0
          [&_.modal-panel]:max-h-dvh
          [&_.modal-panel]:w-full
          [&_.modal-panel]:rounded-t-2xl
          [&_.modal-panel]:rounded-b-none
          sm:items-center sm:p-6
          sm:[&_.modal-panel]:max-h-[calc(100dvh-3rem)]
          sm:[&_.modal-panel]:rounded-xl
        "
      >
        {children}
      </div>
    </dialog>,
    document.body,
  );
};

export default Modal;
