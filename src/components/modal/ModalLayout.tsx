import { SIZE_CLASSES } from "@/components/modal/constants";
import type { ModalLayoutProps } from "@/components/modal/types";
import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { useId, type FC } from "react";

const ModalLayout: FC<ModalLayoutProps> = ({
  title,
  children,
  onClose,
  eyebrow,
  description,
  footer,
  size = "lg",
  closeLabel = "Close dialog",
  className,
  bodyClassName,
  footerClassName,
}) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <section
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "modal-panel flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-2xl sm:max-h-[calc(100dvh-3rem)]",
        SIZE_CLASSES[size],
        className,
      )}
    >
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary-text">
              {eyebrow}
            </p>
          )}

          <h2
            id={titleId}
            className="mt-0.5 wrap-break-word text-xl font-semibold text-foreground sm:text-2xl"
          >
            {title}
          </h2>

          {description && (
            <p
              id={descriptionId}
              className="mt-1.5 wrap-break-word text-sm text-secondary-text"
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-secondary-text hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5",
          bodyClassName,
        )}
      >
        {children}
      </div>

      {footer !== undefined && (
        <footer
          className={cn(
            "flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-6 sm:py-4",
            footerClassName,
          )}
        >
          {footer}
        </footer>
      )}
    </section>
  );
};

export default ModalLayout;
