import { ArrowRightIcon, CheckCircleIcon } from "@/assets/icons/icons";
import HelpHighlight from "@/features/help-centre/components/HelpHighlight";
import type { HelpArticle } from "@/features/help-centre/types";
import { getArticleMeta, topicOf } from "@/features/help-centre/utils";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface HelpArticleListProps {
  articles: readonly HelpArticle[];
  ariaLabel: string;
  tokens?: readonly string[];
  showTopic?: boolean;
  showSummary?: boolean;
  viewedIds?: readonly string[];
  currentId?: string;
  compact?: boolean;
  className?: string;
}

const HelpArticleList: FC<HelpArticleListProps> = ({
  articles,
  ariaLabel,
  tokens,
  showTopic = false,
  showSummary = false,
  viewedIds = [],
  currentId,
  compact = false,
  className,
}) => {
  const help = useHelpRoutes();

  return (
    <ul aria-label={ariaLabel} className={cn("space-y-1", className)}>
      {articles.map((article, index) => {
        const topic = topicOf(article);
        const Icon = topic.icon;
        const current = article.id === currentId;
        const viewed = viewedIds.includes(article.id);

        return (
          <li
            key={article.id}
            className="animate-fade-up"
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <Link
              to={help.article(article.id)}
              viewTransition
              aria-current={current ? "page" : undefined}
              className={cn(
                "group -mx-2 flex items-start gap-3 rounded-xl px-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                compact ? "py-2" : "py-3",
                current ? "bg-hover" : "hover:bg-hover",
              )}
            >
              {!compact && (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              )}

              <span className="min-w-0 flex-1">
                {showTopic && (
                  <span className="block text-xs text-secondary-text">
                    {topic.label}
                  </span>
                )}
                <span
                  className={cn(
                    "block wrap-break-word font-medium text-foreground group-hover:underline",
                    compact ? "text-sm" : "text-sm sm:text-base",
                  )}
                >
                  <HelpHighlight text={article.question} tokens={tokens} />
                </span>
                {showSummary && (
                  <span className="mt-1 line-clamp-2 block text-sm text-secondary-text">
                    <HelpHighlight text={article.summary} tokens={tokens} />
                  </span>
                )}
                {!compact && (
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-secondary-text">
                    {getArticleMeta(article)}
                    {viewed && !current && (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircleIcon
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        Viewed
                      </span>
                    )}
                  </span>
                )}
              </span>

              <ArrowRightIcon
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-secondary-text transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default HelpArticleList;
