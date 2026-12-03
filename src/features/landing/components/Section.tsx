import ScrollCue from "@/components/common/ScrollCue";
import { SECTION_CONTAINER, SPACING } from "@/features/landing/styles";
import { cn } from "@/utils/cn";
import {
  getSections,
  scrollToNextSection,
  scrollToSectionBefore,
} from "@/utils/scroll.utils";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FC,
} from "react";

interface SectionProps extends ComponentProps<"section"> {
  spacing?: keyof typeof SPACING;
  bordered?: boolean;
  containerClassName?: string;
  cue?: boolean;
  upLabel?: string;
  downLabel?: string;
}

const CUE_PADDING = "pb-10 pt-10 sm:pb-10 sm:pt-10 desk:pb-12 desk:pt-12";

const Section: FC<SectionProps> = ({
  spacing = "default",
  bordered = true,
  className,
  containerClassName,
  cue = false,
  upLabel,
  downLabel,
  children,
  ...props
}) => {
  const ref = useRef<HTMLElement>(null);
  const [position, setPosition] = useState({ first: true, last: true });

  useEffect(() => {
    if (!cue) return;

    const update = () => {
      const sections = getSections();
      const index = ref.current ? sections.indexOf(ref.current) : -1;
      if (index < 0) return;
      const next = { first: index === 0, last: index === sections.length - 1 };
      setPosition((prev) =>
        prev.first === next.first && prev.last === next.last ? prev : next,
      );
    };

    update();
    const frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [cue]);

  const showUp = cue && !position.first;
  const showDown = cue && !position.last;

  return (
    <section
      {...props}
      ref={ref}
      data-scroll-section=""
      className={cn(
        "relative scroll-mt-20",
        bordered && "border-t border-border",
        className,
      )}
    >
      <div
        className={cn(
          SECTION_CONTAINER,
          SPACING[spacing],
          (showUp || showDown) && CUE_PADDING,
          containerClassName,
        )}
      >
        {children}
      </div>

      <ScrollCue
        onUp={showUp ? () => scrollToSectionBefore(ref.current) : undefined}
        onDown={showDown ? () => scrollToNextSection(ref.current) : undefined}
        upLabel={upLabel}
        downLabel={downLabel}
      />
    </section>
  );
};

export default Section;
