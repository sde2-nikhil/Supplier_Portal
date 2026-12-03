import {
  getCurrentSectionIndex,
  getMaxScroll,
  getSections,
  isAtBottom,
  same,
  scrollToNextSection,
  scrollToPreviousSection,
  scrollToTop,
} from "@/utils/scroll.utils";
import { useEffect, useState } from "react";

export interface ScrollState {
  index: number;
  count: number;
  scrolled: boolean;
  scrollable: boolean;
  atBottom: boolean;
}

const INITIAL: ScrollState = {
  index: -1,
  count: 0,
  scrolled: false,
  scrollable: false,
  atBottom: false,
};

export const useSectionScroll = () => {
  const [state, setState] = useState<ScrollState>(INITIAL);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const sections = getSections();
      const next: ScrollState = {
        index: getCurrentSectionIndex(sections),
        count: sections.length,
        scrolled: window.scrollY > 120,
        scrollable: getMaxScroll() > 200,
        atBottom: isAtBottom(),
      };
      setState((prev) => (same(prev, next) ? prev : next));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule); // content height changes
    observer.observe(document.body);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, []);

  return {
    ...state,
    next: () => scrollToNextSection(),
    previous: scrollToPreviousSection,
    top: scrollToTop,
  };
};
