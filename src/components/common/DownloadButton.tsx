import Button from "@/components/ui/Button";
import {
  CheckMarkIcon,
  DownloadIcon,
  SpinnerIcon,
} from "@/components/ui/icons";
import type { Variant } from "@/components/ui/types";
import { cn } from "@/utils/cn";
import { useEffect, useRef, useState, type FC } from "react";

type DownloadResult = boolean | void;

interface DownloadButtonProps {
  onDownload: () => DownloadResult | Promise<DownloadResult>;
  label: string;
  iconOnly?: boolean;
  variant?: Variant;
  disabled?: boolean;
  disabledReason?: string;
  className?: string;
}

type Phase = "idle" | "busy" | "done" | "error";

const DownloadButton: FC<DownloadButtonProps> = ({
  onDownload,
  label,
  iconOnly = false,
  variant = "secondary",
  disabled = false,
  disabledReason,
  className,
}) => {
  const [phase, setPhase] = useState<Phase>("idle");
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const settle = (next: Phase) => {
    setPhase(next);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setPhase("idle"), 2_000);
  };

  const handleClick = async () => {
    if (phase === "busy" || disabled) return;
    setPhase("busy");
    try {
      const result = await onDownload();
      settle(result === false ? "error" : "done");
    } catch {
      settle("error");
    }
  };

  const icon =
    phase === "busy" ? (
      <SpinnerIcon className="size-4 motion-safe:animate-spin" />
    ) : phase === "done" ? (
      <CheckMarkIcon className="size-4" />
    ) : (
      <DownloadIcon className="size-4" />
    );

  const title = disabled
    ? disabledReason
    : phase === "error"
      ? "Download failed. Try again."
      : iconOnly
        ? label
        : undefined;

  const status =
    phase === "done"
      ? "Download started"
      : phase === "error"
        ? "Download failed"
        : "";

  if (iconOnly) {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          disabled={disabled}
          aria-label={label}
          title={title}
          aria-busy={phase === "busy" || undefined}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-secondary-text transition-[color,background-color,border-color,transform] duration-200",
            "hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            "disabled:pointer-events-none disabled:opacity-40",
            phase === "error" && "border-danger text-danger",
            phase === "done" && "border-success-border text-success-foreground",
            className,
          )}
        >
          {icon}
        </button>
        <span className="sr-only" aria-live="polite">
          {status}
        </span>
      </>
    );
  }

  return (
    <>
      <Button
        variant={variant}
        onClick={handleClick}
        disabled={disabled || phase === "busy"}
        title={title}
        className={cn(
          "whitespace-nowrap",
          phase === "error" && "border-danger",
          className,
        )}
      >
        {icon}
        {label}
      </Button>
      <span className="sr-only" aria-live="polite">
        {status}
      </span>
    </>
  );
};

export default DownloadButton;
