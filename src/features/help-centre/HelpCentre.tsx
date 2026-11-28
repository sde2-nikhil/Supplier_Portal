import EmptyState from "@/components/common/EmptyState";
import HelpBanner from "@/components/common/HelpBanner";
import PageHeader from "@/components/common/PageHeader";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { ArrowUpRightIcon, BookIcon, CloseIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import SearchField from "@/components/ui/SearchField";
import HelpFaqItem from "@/features/help-centre/components/HelpFaqItem";
import { ARTICLES, TOPICS } from "@/features/help-centre/constants";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSupportTicketModal } from "@/hooks/useSupportTicketModal";
import { useMemo, useState, type FC } from "react";

const HelpCentre: FC = () => {
  const { openSupportTicket } = useSupportTicketModal();
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue({ value: search, delayMs: 300 });

  const filteredArticles = useMemo(() => {
    return ARTICLES.filter((article) => {
      const matchesTopic = !selectedTopic || article.category === selectedTopic;

      if (!matchesTopic) return false;

      if (!debouncedSearch) return true;

      const searchableText =
        `${article.category} ${article.question} ${article.answer}`.toLowerCase();

      return searchableText.includes(debouncedSearch);
    });
  }, [debouncedSearch, selectedTopic]);

  const handleTopicClick = (topic: string) => {
    setSelectedTopic((currentTopic) => (currentTopic === topic ? null : topic));
    setExpandedArticle(null);
  };

  const handleArticleToggle = (articleId: string) => {
    setExpandedArticle((currentArticle) =>
      currentArticle === articleId ? null : articleId,
    );
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedTopic(null);
    setExpandedArticle(null);
  };

  return (
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Help centre · Supplier Portal</title>

      <PageHeader
        eyebrow="Help centre"
        title="How can we help?"
        description="Practical guides for working with ARB."
      />

      <SearchField
        aria-label="Search help articles"
        className="h-14 px-5"
        onChange={setSearch}
        placeholder="Search quotations, orders, invoices and more..."
        value={search}
      />

      <nav
        aria-label="Help topics"
        className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4"
      >
        {TOPICS.map(({ label, icon: Icon }) => {
          const selected = selectedTopic === label;

          return (
            <button
              key={label}
              type="button"
              aria-label={
                selected ? `Clear ${label} topic filter` : `Filter by ${label}`
              }
              aria-pressed={selected}
              onClick={() => handleTopicClick(label)}
              className={`flex min-h-16 min-w-0 items-center gap-2 rounded-lg border px-2.5 py-3 text-left transition-colors sm:gap-3 sm:px-4 ${
                selected
                  ? "border-primary inverted hover-invert"
                  : "border-border bg-surface text-secondary-text hover-invert"
              }`}
            >
              <Icon className="size-5 shrink-0 sm:size-6" />
              <span className="min-w-0 flex-1 text-xs font-medium leading-4 text-foreground sm:text-sm">
                {label}
              </span>

              {selected ? (
                <CloseIcon className="size-4 shrink-0" />
              ) : (
                <ArrowUpRightIcon className="hidden size-4 shrink-0 lg:block" />
              )}
            </button>
          );
        })}
      </nav>

      <Panel className="p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">
          Frequently asked questions
        </h2>

        {filteredArticles.length > 0 ? (
          <div className="mt-5">
            {filteredArticles.map((article) => (
              <HelpFaqItem
                key={article.id}
                id={article.id}
                category={article.category}
                question={article.question}
                answer={article.answer}
                expanded={expandedArticle === article.id}
                onToggle={handleArticleToggle}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookIcon}
            title="No help articles found"
            description="Try a different search or clear the selected topic."
            action={{
              label: "Clear search and topic",
              onClick: clearFilters,
            }}
          />
        )}
      </Panel>

      <HelpBanner
        title="Still need a hand?"
        description="Our supplier support team can help."
        actionLabel="Contact support"
        onAction={() =>
          openSupportTicket({
            eyebrow: "We're here to help",
            title: "Raise a support ticket",
            description: "Tell us what you need help with.",
            initialCategory: "order",
            // onCreated: retry,
          })
        }
      />
    </div>
  );
};

export default HelpCentre;
