import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import { useSectionScroll } from "@/hooks/useSectionScroll";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const ScrollNavigation: FC = () => {
  const { index, count, scrolled, scrollable, atBottom, next, previous } =
    useSectionScroll();

  const visible = scrollable && scrolled;

  return (
    <div
      role="navigation"
      aria-label="Page sections"
      aria-hidden={!visible}
      inert={!visible}
      style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      className={cn(
        "fixed right-4 z-30 flex flex-col items-center gap-0.5 rounded-full border border-border bg-surface/90 p-1 shadow-lg backdrop-blur transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none sm:right-6",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <NavButton label="Previous section" onClick={previous}>
        <ChevronUpIcon className="size-5" />
      </NavButton>

      {count > 1 && (
        <span
          aria-live="polite"
          className="py-0.5 text-[10px] font-semibold tabular-nums text-secondary-text"
        >
          {Math.max(index, 0) + 1}/{count}
        </span>
      )}

      <NavButton
        label="Next section"
        onClick={next}
        disabled={atBottom}
        primary
      >
        <ChevronDownIcon className="size-5" />
      </NavButton>
    </div>
  );
};

export default ScrollNavigation;

interface NavButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  children: React.ReactNode;
}

const NavButton: FC<NavButtonProps> = ({
  label,
  onClick,
  disabled,
  primary,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className={cn(
      "grid size-10 place-items-center rounded-full transition-[opacity,transform] duration-200 active:scale-95 disabled:cursor-default disabled:opacity-30",
      primary
        ? "bg-primary text-primary-foreground hover:opacity-85 disabled:hover:opacity-30"
        : "text-foreground hover-invert",
    )}
  >
    {children}
  </button>
);
