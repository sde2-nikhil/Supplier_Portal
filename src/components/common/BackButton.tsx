import Button from "@/components/ui/Button";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BackButtonProps {
  fallback: string;
  fallbackLabel?: string;
  label?: string;
  onBack?: () => void;
  className?: string;
}

const BackButton: FC<BackButtonProps> = ({
  fallback,
  fallbackLabel,
  label,
  onBack,
  className,
}) => {
  const back = useBackNavigation({ fallback, fallbackLabel });
  const text = label ?? `Back to ${back.label}`;

  return (
    <Button
      type="button"
      onClick={onBack ?? back.goBack}
      variant="secondary"
      className={cn(
        "group inline-flex h-10 max-w-full items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-secondary-text transition-colors hover-invert",
        className,
      )}
    >
      <ArrowLeftIcon className="size-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
      <span className="truncate">{text}</span>
    </Button>
  );
};

export default BackButton;
