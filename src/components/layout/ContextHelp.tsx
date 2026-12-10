import { ArrowRightIcon, BookIcon } from "@/assets/icons/icons";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { APP_ROUTES } from "@/constants/routes";
import { getHelpContext } from "@/features/help-centre/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { fromLocation } from "@/utils/navigation.utils";
import { getHelpArticlePath } from "@/utils/routes";
import { useMemo, type FC } from "react";
import { Link, useLocation } from "react-router-dom";

const ContextHelp: FC = () => {
  const location = useLocation();
  const { hasAccess } = useBrandAccess();
  const context = useMemo(
    () => getHelpContext(location.pathname, hasAccess),
    [location.pathname, hasAccess],
  );

  if (!context) return null;

  const from = fromLocation(location);

  return (
    <aside
      key={context.label}
      aria-label={`Help with ${context.label}`}
      className={`animate-fade-in mx-auto mt-10 ${PAGE_MAX_WIDTH}`}
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-border bg-surface/60 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:gap-5">
        <p className="flex shrink-0 items-center gap-2 text-sm font-medium text-foreground">
          <BookIcon aria-hidden="true" className="size-4 text-secondary-text" />
          Help with {context.label}
        </p>

        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          {context.articles.map((article) => (
            <li key={article.id} className="min-w-0 max-w-full">
              <Link
                to={getHelpArticlePath(article.id)}
                state={from}
                viewTransition
                className="block truncate rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-foreground transition-colors hover-invert sm:text-sm"
              >
                {article.question}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to={APP_ROUTES.help}
          state={from}
          viewTransition
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
        >
          Help centre
          <ArrowRightIcon
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </aside>
  );
};

export default ContextHelp;
