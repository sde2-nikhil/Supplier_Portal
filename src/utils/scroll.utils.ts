import type { ScrollState } from "@/hooks/useSectionScroll";

export const SCROLL_SECTION_ATTR = "data-scroll-section";
export const STICKY_OFFSET_ATTR = "data-sticky-offset";

const SECTION_SELECTOR = `[${SCROLL_SECTION_ATTR}]`;
const STICKY_SELECTOR = `[${STICKY_OFFSET_ATTR}]`;

export const prefersReducedMotion = (): boolean =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const behavior = (): ScrollBehavior =>
  prefersReducedMotion() ? "auto" : "smooth";

export const getStickyOffset = (): number => {
  let offset = 0;
  document.querySelectorAll<HTMLElement>(STICKY_SELECTOR).forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.height > 0 && rect.top <= 1)
      offset = Math.max(offset, rect.bottom);
  });
  return offset;
};

export const getSections = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(SECTION_SELECTOR));

export const getMaxScroll = (): number =>
  Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);

export const isAtBottom = (tolerance = 8): boolean =>
  window.scrollY >= getMaxScroll() - tolerance;

export const scrollToY = (top: number) =>
  window.scrollTo({
    top: Math.min(Math.max(top, 0), getMaxScroll()),
    behavior: behavior(),
  });

export const scrollToTop = () => scrollToY(0);
export const scrollToBottom = () => scrollToY(getMaxScroll());

export const scrollToElement = (el: HTMLElement) =>
  scrollToY(
    window.scrollY + el.getBoundingClientRect().top - getStickyOffset(),
  );

export const getCurrentSectionIndex = (sections: HTMLElement[]): number => {
  if (sections.length === 0) return -1;
  if (isAtBottom()) return sections.length - 1;

  const line = getStickyOffset() + 8;
  let index = -1;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) index = i;
  });
  return index;
};

export const scrollToNextSection = (from?: HTMLElement | null) => {
  const sections = getSections();
  const index = from
    ? sections.indexOf(from)
    : getCurrentSectionIndex(sections);
  const next = sections[index + 1];

  if (!next) return scrollToBottom();

  const target =
    window.scrollY + next.getBoundingClientRect().top - getStickyOffset();
  if (target >= getMaxScroll() - 8) return scrollToBottom();
  scrollToElement(next);
};

export const scrollToPreviousSection = () => {
  const sections = getSections();
  const index = getCurrentSectionIndex(sections);
  if (index < 0) return scrollToTop();

  const current = sections[index];
  const offsetFromTop = current.getBoundingClientRect().top - getStickyOffset();
  if (offsetFromTop < -24) return scrollToElement(current); // mid-section

  const previous = sections[index - 1];
  if (previous) scrollToElement(previous);
  else scrollToTop();
};

export const scrollToSectionBefore = (from: HTMLElement | null) => {
  const sections = getSections();
  const previous = from ? sections[sections.indexOf(from) - 1] : undefined;
  if (previous) scrollToElement(previous);
  else scrollToTop();
};

export const same = (a: ScrollState, b: ScrollState) =>
  a.index === b.index &&
  a.count === b.count &&
  a.scrolled === b.scrolled &&
  a.scrollable === b.scrollable &&
  a.atBottom === b.atBottom;
