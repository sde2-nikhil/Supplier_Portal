import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface ScrollCueProps {
  onUp?: () => void;
  onDown?: () => void;
  upLabel?: string;
  downLabel?: string;
  className?: string;
}

const BASE =
  "pointer-events-auto grid place-items-center text-secondary-text transition-colors hover-invert active:scale-95 motion-reduce:transition-none";

// One circle: the button is the circle, so the hover fill is a full circle
const SINGLE = `${BASE} size-11 rounded-full border border-border bg-surface shadow-md`;

// Two halves inside one capsule: the capsule clips the hover fill
const HALF = `${BASE} h-8 w-10 sm:h-9 sm:w-11`;

const ScrollCue: FC<ScrollCueProps> = ({
  onUp,
  onDown,
  upLabel = "Previous section",
  downLabel = "Next section",
  className,
}) => {
  if (!onUp && !onDown) return null;

  const both = Boolean(onUp && onDown);

  const up = onUp && (
    <button
      type="button"
      onClick={onUp}
      aria-label={upLabel}
      title={upLabel}
      className={both ? HALF : SINGLE}
    >
      <ChevronUpIcon className="size-5 animate-scroll-cue-up motion-reduce:animate-none" />
    </button>
  );

  const down = onDown && (
    <button
      type="button"
      onClick={onDown}
      aria-label={downLabel}
      title={downLabel}
      className={both ? HALF : SINGLE}
    >
      <ChevronDownIcon className="size-5 animate-scroll-cue-down motion-reduce:animate-none" />
    </button>
  );

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex translate-y-1/2 justify-center",
        className,
      )}
    >
      {both ? (
        <div className="pointer-events-auto flex flex-col overflow-hidden rounded-full border border-border bg-surface shadow-md">
          {up}
          <span aria-hidden="true" className="mx-2 h-px bg-border sm:mx-2.5" />
          {down}
        </div>
      ) : (
        (up ?? down)
      )}
    </div>
  );
};

export default ScrollCue;
