import { ArrowUpRightIcon, BookIcon, LockIcon } from "@/assets/icons/icons";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import Skeleton from "@/components/skeleton/Skeleton";
import ButtonLink from "@/components/ui/ButtonLink";
import HelpArticleList from "@/features/help-centre/components/HelpArticleList";
import HelpContactCard from "@/features/help-centre/components/HelpContactCard";
import HelpTopicGrid from "@/features/help-centre/components/HelpTopicGrid";
import { HELP_LIST_ERROR, HELP_TOPICS } from "@/features/help-centre/constants";
import { helpService } from "@/features/help-centre/help.service";
import {
  countByTopic,
  getHelpTopic,
  getTopicArticles,
} from "@/features/help-centre/utils";
import { SUPPORT_TEAMS } from "@/features/support/constants";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useHelpActivity } from "@/hooks/useHelpActivity";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { useMemo, type FC } from "react";
import { useParams } from "react-router-dom";

const HelpTopicDetails: FC = () => {
  const { topicId } = useParams();
  const topic = getHelpTopic(topicId);
  const { state, retry } = useAsyncData(
    helpService.getArticles,
    HELP_LIST_ERROR,
  );
  const { recentIds } = useHelpActivity();
  const help = useHelpRoutes();

  const all = useMemo(
    () => (state.status === "success" ? state.data : []),
    [state],
  );
  const articles = useMemo(
    () => (topic ? getTopicArticles(topic.id, all) : []),
    [topic, all],
  );
  const counts = useMemo(() => countByTopic(all), [all]);

  if (!topic) {
    return (
      <RecordPage>
        <title>Topic not found · Help centre · Supplier Portal</title>
        <EmptyState
          icon={BookIcon}
          title="Help topic not found"
          description={`We couldn't find ${topicId ? `"${topicId}"` : "this topic"}. The link may be out of date.`}
          action={{ label: "Back to help centre", to: help.home }}
        />
      </RecordPage>
    );
  }

  const count = state.status === "success" ? articles.length : null;
  const Icon = topic.icon;

  return (
    <RecordPage>
      <title>{`${topic.label} · Help centre · Supplier Portal`}</title>

      <RecordPageHeader
        eyebrow="Help topic"
        title={topic.label}
        reference={
          count === null
            ? "Loading guides…"
            : `${count} ${count === 1 ? "guide" : "guides"}`
        }
        meta={<span>{topic.description}</span>}
        backTo={help.home}
        actions={
          topic.screen && (
            <ButtonLink
              to={help.isGuest ? help.signIn(topic.screen.to) : topic.screen.to}
              variant="secondary"
              viewTransition
            >
              {help.isGuest && (
                <LockIcon aria-hidden="true" className="size-4" />
              )}
              {help.isGuest ? "Sign in to open" : "Open"} {topic.screen.label}
              {!help.isGuest && (
                <ArrowUpRightIcon aria-hidden="true" className="size-4" />
              )}
            </ButtonLink>
          )
        }
      />

      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.status !== "error" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <RecordSectionCard
            title="Guides"
            description={`Everything about ${topic.label.toLowerCase()}`}
          >
            {state.status === "loading" ? (
              <div
                aria-busy="true"
                aria-label="Loading guides"
                className="space-y-5"
              >
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="flex gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : articles.length > 0 ? (
              <HelpArticleList
                articles={articles}
                ariaLabel={`${topic.label} guides`}
                showSummary
                viewedIds={recentIds}
              />
            ) : (
              <EmptyState
                icon={Icon}
                title="No guides here yet"
                description="We're writing guides for this topic. Ask support in the meantime."
              />
            )}
          </RecordSectionCard>

          <HelpContactCard
            title={`Ask ${SUPPORT_TEAMS[topic.supportCategory]}`}
            description={`Can't find your answer? Raise a ${topic.label.toLowerCase()} ticket and the right team picks it up.`}
            preset={{ category: topic.supportCategory }}
            actionLabel="Raise a ticket"
          />
        </div>
      )}

      <section aria-labelledby="help-other-topics" className="space-y-3 pt-2">
        <h2
          id="help-other-topics"
          className="text-sm font-semibold uppercase tracking-[0.15em] text-secondary-text"
        >
          Other topics
        </h2>
        <HelpTopicGrid
          topics={HELP_TOPICS}
          counts={counts}
          currentId={topic.id}
          compact
        />
      </section>
    </RecordPage>
  );
};

export default HelpTopicDetails;
