import type { ModalFormShellProps } from "@/components/modal/types";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const ModalFormShell: FC<ModalFormShellProps> = ({
  id,
  onSubmit,
  children,
  error,
  busy = false,
  noValidate = false,
  footer,
  className,
}) => {
  return (
    <form
      id={id}
      onSubmit={onSubmit}
      noValidate={noValidate}
      aria-busy={busy || undefined}
      className={cn("space-y-3", className)}
    >
      {children}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {footer && <div className="border-t border-border pt-3">{footer}</div>}
    </form>
  );
};

export default ModalFormShell;
