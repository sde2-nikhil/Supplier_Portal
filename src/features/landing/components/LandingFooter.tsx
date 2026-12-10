import BrandMark from "@/components/common/BrandMark";
import { ROUTES } from "@/constants/routes";
import { HELP_CONTACT_ANCHOR } from "@/features/help-centre/constants";
import { FOOTER } from "@/features/landing/constants";
import { type FC } from "react";
import { Link } from "react-router-dom";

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

        <p className="hidden md:block md:justify-self-center md:text-center">
          {FOOTER.company} · {FOOTER.tagline}
        </p>

        <Link
          to={{ pathname: ROUTES.help, hash: HELP_CONTACT_ANCHOR }}
          viewTransition
          className="font-medium text-foreground underline-offset-2 hover:underline md:justify-self-end"
        >
          {FOOTER.contact}
        </Link>
      </div>
    </footer>
  );
};

export default LandingFooter;
