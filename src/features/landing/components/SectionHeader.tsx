import { cn } from "@/utils/cn";
import { type FC, type ReactNode } from "react";

interface SectionHeaderProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  className?: string;
}

const SectionHeader: FC<SectionHeaderProps> = ({
  id,
  eyebrow,
  title,
  description,
  className,
}) => {
  return (
    <header className={cn("mb-5 max-w-3xl sm:mb-6 desk:mb-8", className)}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-text">
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl desk:text-4xl",
          eyebrow && "mt-3",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary-text">
          {description}
        </p>
      )}
    </header>
  );
};

export default SectionHeader;
