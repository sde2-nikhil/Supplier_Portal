import { ChatIcon, LockIcon, SearchIcon } from "@/assets/icons/icons";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordPage from "@/components/record/RecordPage";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import SearchField from "@/components/ui/SearchField";
import { APP_ROUTES } from "@/constants/routes";
import HelpArticleList from "@/features/help-centre/components/HelpArticleList";
import HelpCentreSkeleton from "@/features/help-centre/components/HelpCentreSkeleton";
import HelpContactCard from "@/features/help-centre/components/HelpContactCard";
import HelpDemoControls from "@/features/help-centre/components/HelpDemoControls";
import HelpFaqItem from "@/features/help-centre/components/HelpFaqItem";
import HelpTicketsCard from "@/features/help-centre/components/HelpTicketsCard";
import HelpTopicGrid from "@/features/help-centre/components/HelpTopicGrid";
import {
  HELP_CONTACT_ANCHOR,
  HELP_LIMITS,
  HELP_LIST_ERROR,
  HELP_SEARCH_SUGGESTIONS,
  HELP_TOPICS,
} from "@/features/help-centre/constants";
import { helpService } from "@/features/help-centre/help.service";
import type { HelpArticle, HelpDemoAction } from "@/features/help-centre/types";
import {
  cleanQuery,
  countByTopic,
  getSearchSupportPreset,
  searchHelpArticles,
  tokenize,
  topicOf,
} from "@/features/help-centre/utils";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useHelpActivity } from "@/hooks/useHelpActivity";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { useEffect, useMemo, useRef, useState, type FC } from "react";
import { useSearchParams } from "react-router-dom";

const SEARCH_DELAY_MS = 300;

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const HelpCentre: FC = () => {
  const [params, setParams] = useSearchParams();
  const urlQuery = cleanQuery(params.get("q"));
  const searchRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { state, retry } = useAsyncData(
    helpService.getArticles,
    HELP_LIST_ERROR,
  );
  useScrollToHash(state.status === "success");
  const activity = useHelpActivity();
  const help = useHelpRoutes();

  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    if (urlQuery !== cleanQuery(search)) setSearch(urlQuery);
  }

  useEffect(() => {
    const next = cleanQuery(search);
    if (next === urlQuery) return;
    const timer = window.setTimeout(
      () =>
        setParams(
          (current) => {
            const updated = new URLSearchParams(current);
            if (next) updated.set("q", next);
            else updated.delete("q");
            return updated;
          },
          { replace: true, preventScrollReset: true },
        ),
      next ? SEARCH_DELAY_MS : 0,
    );
    return () => window.clearTimeout(timer);
  }, [search, urlQuery, setParams]);

  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener(
      "keydown",
      (event) => {
        if (
          event.key !== "/" ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          isTypingTarget(event.target)
        )
          return;
        event.preventDefault();
        searchRef.current?.focus();
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, []);

  const articles = useMemo<readonly HelpArticle[]>(
    () => (state.status === "success" ? state.data : []),
    [state],
  );
  const searching = urlQuery !== "";
  const tokens = useMemo(() => tokenize(urlQuery), [urlQuery]);
  const tooShort = searching && tokens.length === 0;

  const results = useMemo(
    () =>
      searchHelpArticles(urlQuery, articles).map((result) => result.article),
    [urlQuery, articles],
  );
  const counts = useMemo(() => countByTopic(articles), [articles]);
  const popular = useMemo(
    () => articles.filter((article) => article.popular),
    [articles],
  );
  const faqs = useMemo(
    () => articles.filter((article) => article.faq),
    [articles],
  );
  const recent = useMemo(
    () =>
      activity.recentIds
        .map((id) => articles.find((article) => article.id === id))
        .filter((article): article is HelpArticle => !!article),
    [activity.recentIds, articles],
  );

  const runSearch = (term: string) => {
    setSearch(term);
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        const next = cleanQuery(term);
        if (next) updated.set("q", next);
        else updated.delete("q");
        return updated;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  const clearSearch = () => {
    setSearch("");
    searchRef.current?.focus();
  };

  const handleDemo = (action: HelpDemoAction) => {
    if (action === "fail_next") {
      helpService.failNextLoad();
      setNotice(null);
      retry();
      return;
    }
    if (action === "clear_recent") {
      activity.clearRecent();
      setNotice("Viewing history cleared.");
      return;
    }
    activity.clearFeedback();
    setNotice("Your feedback on guides has been reset.");
  };

  const sidebar = (
    <aside aria-label="Your help activity" className="space-y-6">
      {recent.length > 0 && (
        <RecordSectionCard
          title="Recently viewed"
          actions={
            <Button
              variant="ghost"
              className="h-8 px-2 text-xs"
              onClick={() => {
                activity.clearRecent();
                setNotice("Viewing history cleared.");
              }}
            >
              Clear
            </Button>
          }
          bodyClassName="px-5 py-3"
        >
          <HelpArticleList
            articles={recent}
            ariaLabel="Recently viewed guides"
            compact
          />
        </RecordSectionCard>
      )}
      {!help.isGuest && <HelpTicketsCard delay={1} />}
      <HelpContactCard
        id={HELP_CONTACT_ANCHOR}
        preset={getSearchSupportPreset(urlQuery)}
        description={
          searching
            ? "Didn't find it? We'll pass your search on to the support team."
            : undefined
        }
      />
    </aside>
  );

  return (
    <RecordPage>
      <title>
        {searching
          ? `“${urlQuery}” · Help centre · Supplier Portal`
          : "Help centre · Supplier Portal"}
      </title>

      <PageHeader
        eyebrow="Help centre"
        title="How can we help?"
        description="Step-by-step guides for working with ARB."
        actions={
          help.isGuest ? (
            <ButtonLink
              to={help.signIn()}
              variant="secondary"
              viewTransition
              className="w-full sm:w-auto"
            >
              <LockIcon aria-hidden="true" className="size-4" />
              Sign in for support
            </ButtonLink>
          ) : (
            <ButtonLink
              to={APP_ROUTES.support}
              variant="secondary"
              viewTransition
              className="w-full sm:w-auto"
            >
              <ChatIcon aria-hidden="true" className="size-4" />
              My support tickets
            </ButtonLink>
          )
        }
      />

      <div className="space-y-3">
        <SearchField
          ref={searchRef}
          aria-label="Search help guides"
          aria-keyshortcuts="/"
          className="h-14 px-5"
          maxLength={HELP_LIMITS.maxQuery}
          onChange={setSearch}
          onSubmit={(value) => runSearch(value)}
          placeholder="Search quotations, orders, invoices and more…"
          value={search}
          autoComplete="off"
        />
        <div className="flex flex-wrap items-center gap-2 text-xs text-secondary-text">
          <span>Popular:</span>
          {HELP_SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => runSearch(term)}
              aria-pressed={urlQuery === term}
              className="rounded-full border border-border bg-surface px-3 py-1 text-foreground transition-colors hover-invert aria-pressed:border-primary"
            >
              {term}
            </button>
          ))}
          <span className="ml-auto hidden lg:inline">
            Press{" "}
            <kbd className="rounded border border-border bg-hover px-1.5 font-sans">
              /
            </kbd>{" "}
            to search
          </span>
        </div>
      </div>

      <RecordFeedback notice={notice} error={null} onReload={retry} />

      {state.status === "loading" && <HelpCentreSkeleton />}

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status === "success" && (
        <>
          <p role="status" aria-live="polite" className="sr-only">
            {searching
              ? `${results.length} ${results.length === 1 ? "guide" : "guides"} found for ${urlQuery}`
              : ""}
          </p>

          {!searching && (
            <section aria-labelledby="help-topics-title" className="space-y-3">
              <h2
                id="help-topics-title"
                className="text-sm font-semibold uppercase tracking-[0.15em] text-secondary-text"
              >
                Browse by topic
              </h2>
              <HelpTopicGrid topics={HELP_TOPICS} counts={counts} />
            </section>
          )}

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div
              key={searching ? "search" : "browse"}
              className="min-w-0 space-y-6"
            >
              {searching ? (
                <RecordSectionCard
                  title={
                    tooShort
                      ? "Keep typing…"
                      : results.length > 0
                        ? `${results.length} ${results.length === 1 ? "guide" : "guides"} for “${urlQuery}”`
                        : `No guides for “${urlQuery}”`
                  }
                  actions={
                    <Button
                      variant="ghost"
                      className="h-8 px-2 text-xs"
                      onClick={clearSearch}
                    >
                      Clear search
                    </Button>
                  }
                >
                  {tooShort ? (
                    <p className="py-6 text-center text-sm text-secondary-text">
                      Type at least {HELP_LIMITS.minWord} letters to search.
                    </p>
                  ) : results.length > 0 ? (
                    <HelpArticleList
                      articles={results}
                      ariaLabel="Search results"
                      tokens={tokens}
                      showTopic
                      showSummary
                      viewedIds={activity.recentIds}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                      <SearchIcon
                        aria-hidden="true"
                        className="size-8 text-secondary-text"
                      />
                      <p className="font-medium text-foreground">
                        We couldn't find a guide for that
                      </p>
                      <p className="max-w-sm text-sm text-secondary-text">
                        Check the spelling, try fewer words, or pick one of
                        these:
                      </p>
                      <div className="mt-2 flex flex-wrap justify-center gap-2">
                        {HELP_SEARCH_SUGGESTIONS.slice(
                          0,
                          HELP_LIMITS.searchSuggestions,
                        ).map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => runSearch(term)}
                            className="rounded-full border border-border px-3 py-1 text-sm text-foreground transition-colors hover-invert"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </RecordSectionCard>
              ) : (
                <>
                  <RecordSectionCard
                    title="Popular guides"
                    description="What other suppliers read most this month"
                  >
                    {popular.length > 0 ? (
                      <HelpArticleList
                        articles={popular}
                        ariaLabel="Popular guides"
                        showTopic
                        viewedIds={activity.recentIds}
                      />
                    ) : (
                      <p className="text-sm text-secondary-text">
                        No popular guides yet.
                      </p>
                    )}
                  </RecordSectionCard>

                  {faqs.length > 0 && (
                    <RecordSectionCard
                      title="Frequently asked questions"
                      delay={1}
                      bodyClassName="px-5 pb-1 pt-0 [&>article:first-child]:border-t-0"
                    >
                      {faqs.map((article) => (
                        <HelpFaqItem
                          key={article.id}
                          id={article.id}
                          category={topicOf(article).label}
                          question={article.question}
                          answer={article.summary}
                          expanded={expandedFaq === article.id}
                          onToggle={(id) =>
                            setExpandedFaq((current) =>
                              current === id ? null : id,
                            )
                          }
                        />
                      ))}
                    </RecordSectionCard>
                  )}
                </>
              )}
            </div>

            {sidebar}
          </div>
        </>
      )}

      <HelpDemoControls
        recentCount={activity.recentIds.length}
        feedbackCount={Object.keys(activity.feedback).length}
        onAction={handleDemo}
      />
    </RecordPage>
  );
};

export default HelpCentre;
