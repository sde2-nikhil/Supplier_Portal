import { SECTION_CONTAINER, SPACING } from "@/features/landing/styles";
import { cn } from "@/utils/cn";
import { type ComponentProps, type FC } from "react";

interface SectionProps extends ComponentProps<"section"> {
  spacing?: keyof typeof SPACING;
  bordered?: boolean;
  containerClassName?: string;
}

const Section: FC<SectionProps> = ({
  spacing = "default",
  bordered = true,
  className,
  containerClassName,
  children,
  ...props
}) => {
  return (
    <section
      {...props}
      className={cn(
        "scroll-mt-20",
        bordered && "border-t border-border",
        className,
      )}
    >
      <div
        className={cn(SECTION_CONTAINER, SPACING[spacing], containerClassName)}
      >
        {children}
      </div>
    </section>
  );
};

export default Section;
