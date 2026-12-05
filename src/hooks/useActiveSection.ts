import { useCallback, useEffect, useRef, useState } from "react";

export const useActiveSection = <T extends string>(ids: readonly T[]) => {
  const [active, setActive] = useState<T>(ids[0] as T);
  const pausedUntil = useRef(0);

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visible = new Set<string>();
    let frame = 0;

    const pick = () => {
      frame = 0;
      if (Date.now() < pausedUntil.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      const next = atBottom
        ? ids[ids.length - 1]
        : ids.find((id) => visible.has(id));
      if (next) setActive(next);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        schedule();
      },
      { rootMargin: "-150px 0px -55% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [ids]);

  const select = useCallback((id: T) => {
    pausedUntil.current = Date.now() + 800;
    setActive(id);
  }, []);

  return { active, select };
};
