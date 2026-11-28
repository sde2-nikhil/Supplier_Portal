import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface AnimatedHeightProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Expands / collapses its content with a pure-CSS `grid-template-rows`
 * transition (0fr ↔ 1fr).
 *
 * The previous version measured content with a ResizeObserver and pushed the
 * pixel height through React state, while callers toggled the content with
 * `hidden`. That re-rendered on every resize, and on close the text vanished
 * instantly while an empty box was still shrinking (a visible flicker).
 * Here the content stays painted for the whole animation and collapsed
 * content is `inert`, so it is neither focusable nor announced.
 */
const AnimatedHeight: FC<AnimatedHeightProps> = ({
  open,
  children,
  className,
}) => (
  <div
    className={cn(
      "grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      className,
    )}
  >
    <div inert={!open} className="min-h-0 overflow-hidden">
      {children}
    </div>
  </div>
);

export default AnimatedHeight;
