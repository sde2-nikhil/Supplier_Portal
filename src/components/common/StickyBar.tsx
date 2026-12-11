import { cn } from "@/utils/cn";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from "react";

interface StickyBarProps {
  children: ReactNode;
  resetKey?: string;
  className?: string;
}

const getHeaderOffset = (): number =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--app-header-h",
    ),
  ) || 0;

const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const StickyBar: FC<StickyBarProps> = ({ children, resetKey, className }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const naturalTopRef = useRef(0);
  const [stuck, setStuck] = useState(false);

  useLayoutEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;

      const offset = getHeaderOffset();
      const top = bar.getBoundingClientRect().top;
      const isStuck = window.scrollY > 0 && top <= offset + 0.5;

      if (!isStuck) naturalTopRef.current = top + window.scrollY;

      setStuck(isStuck);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!stuck) return;

    window.scrollTo({
      top: Math.max(0, naturalTopRef.current - getHeaderOffset()),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  return (
    <div
      ref={barRef}
      data-stuck={stuck || undefined}
      style={{ top: "var(--app-header-h, 0px)" }}
      className={cn(
        "sticky z-20 -mx-3 -my-2 border-b border-transparent px-3 py-2 sm:-mx-5 sm:px-5 lg:-mx-4 lg:px-4",
        "transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        stuck
          ? "border-border bg-surface/80 shadow-[0_12px_24px_-20px_rgb(0_0_0/0.45)] backdrop-blur-md backdrop-saturate-150"
          : "bg-transparent",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default StickyBar;
