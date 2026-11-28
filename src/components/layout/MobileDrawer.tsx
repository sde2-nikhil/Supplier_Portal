import {
  useEffect,
  useLayoutEffect,
  useRef,
  type FC,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import lockScrollOutsideDialogs from "@/utils/dialogScrollLock";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

const MobileDrawer: FC<MobileDrawerProps> = ({ open, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }

    const unlockPageScroll = lockScrollOutsideDialogs(dialog);
    if (!dialog.open) dialog.showModal();
    return unlockPageScroll;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    window.matchMedia("(min-width: 64rem)").addEventListener(
      "change",
      (event) => {
        if (event.matches) onClose();
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [open, onClose]);

  return createPortal(
    <dialog
      ref={ref}
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="drawer m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-hidden bg-sidebar p-0 text-foreground lg:hidden"
    >
      {children}
    </dialog>,
    document.body,
  );
};

export default MobileDrawer;
