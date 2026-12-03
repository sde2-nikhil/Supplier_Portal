import BrandMark from "@/components/common/BrandMark";
import { FOOTER, SUPPORT_EMAIL } from "@/features/landing/constants";
import { cn } from "@/utils/cn";
import { type FC } from "react";

const LandingFooter: FC = () => {
  return (
    <footer className="border-t border-border bg-background">
      <div
        className="mx-auto grid max-w-7xl items-center gap-4 px-4 pt-6 text-sm text-secondary-text sm:px-8 md:grid-cols-3 desk:px-10"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="hidden md:block md:justify-self-start">
          <BrandMark />
        </div>

        <p
          className={cn(
            "md:justify-self-center md:text-center",
            SUPPORT_EMAIL && "hidden md:block",
          )}
        >
          {FOOTER.company} · {FOOTER.tagline}
        </p>

        {SUPPORT_EMAIL && (
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-foreground underline-offset-2 hover:underline md:justify-self-end"
          >
            {FOOTER.contact}
          </a>
        )}
      </div>
    </footer>
  );
};

export default LandingFooter;
