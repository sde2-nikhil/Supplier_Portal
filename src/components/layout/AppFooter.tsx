import { PAGE_GUTTER_MARGIN } from "@/components/layout/layout";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { APP_COMPANY, PROTOTYPE_NOTE } from "@/constants/app";
import { APP_ROUTES } from "@/constants/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

const AppFooter: FC = () => {
  return (
    <footer
      className={`border-t border-border text-xs text-secondary-text ${PAGE_GUTTER_MARGIN}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-4 md:grid md:grid-cols-3 md:pb-5 md:pt-5">
        <span className="hidden md:block md:justify-self-start">
          {APP_COMPANY}
        </span>

        <span className="flex items-center gap-2 md:justify-self-center">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-foreground"
          />
          {PROTOTYPE_NOTE}
        </span>

        <Link
          to={APP_ROUTES.help}
          className="inline-flex items-center gap-1 hover:text-foreground md:justify-self-end"
        >
          Help &amp; guidance <ArrowUpRightIcon className="size-3.5" />
        </Link>
      </div>
    </footer>
  );
};

export default AppFooter;
