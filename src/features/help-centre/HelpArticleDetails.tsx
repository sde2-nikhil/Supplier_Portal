import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookIcon,
  CheckMarkIcon,
  DocumentIcon,
  LockIcon,
} from "@/assets/icons/icons";
import RecordCallout from "@/components/record/RecordCallout";
import RecordPage from "@/components/record/RecordPage";
import RecordPageHeader from "@/components/record/RecordPageHeader";
import RecordSectionCard from "@/components/record/RecordSectionCard";
import RecordStateView from "@/components/record/RecordStateView";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import HelpArticleList from "@/features/help-centre/components/HelpArticleList";
import HelpContactCard from "@/features/help-centre/components/HelpContactCard";
import HelpFeedbackCard from "@/features/help-centre/components/HelpFeedbackCard";
import { HELP_ARTICLE_ERROR } from "@/features/help-centre/constants";
import { helpService } from "@/features/help-centre/help.service";
import type { HelpArticle } from "@/features/help-centre/types";
import {
  canShowAction,
  getAdjacentArticles,
  getArticleMeta,
  getArticleSupportPreset,
  getArticleUrl,
  getRelatedArticles,
  getTopicArticles,
  topicOf,
} from "@/features/help-centre/utils";
import { PoServiceError } from "@/features/purchase-order/purchaseOrders.service";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { useHelpActivity } from "@/hooks/useHelpActivity";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { useRecordDetails } from "@/hooks/useRecordDetails";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format.utils";
import { fromLocation } from "@/utils/navigation.utils";
import { getSupportCreatePath, toAppHelpPath } from "@/utils/routes";
import { useEffect, useMemo, useState, type FC } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const loadArticle = (id: string, signal: AbortSignal) =>
  helpService.getArticle(id, signal);

const isNotFound = (error: unknown) =>
  error instanceof PoServiceError && error.code === "not_found";

type CopyState = "idle" | "copied" | "failed";

const CopyLinkButton: FC<{ articleId: string }> = ({ articleId }) => {
  const [copy, setCopy] = useState<CopyState>("idle");

  useEffect(() => {
    if (copy === "idle") return;
    const timer = window.setTimeout(() => setCopy("idle"), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(getArticleUrl(articleId));
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  };

  return (
    <Button variant="secondary" onClick={() => void handleCopy()}>
      {copy === "copied" ? (
        <CheckMarkIcon aria-hidden="true" className="size-4" />
      ) : (
        <DocumentIcon aria-hidden="true" className="size-4" />
      )}
      <span aria-live="polite">
        {copy === "copied"
          ? "Link copied"
          : copy === "failed"
            ? "Couldn't copy — use the address bar"
            : "Copy link"}
      </span>
    </Button>
  );
};

const ArticleSteps: FC<{ article: HelpArticle; brandAccess: boolean }> = ({
  article,
  brandAccess,
}) => {
  const location = useLocation();
  const help = useHelpRoutes();
  const action = canShowAction(article, brandAccess) ? article.action : null;

  return (
    <RecordSectionCard
      id="help-steps"
      title="Step by step"
      description={`${article.steps.length} ${article.steps.length === 1 ? "step" : "steps"}`}
      delay={1}
    >
      <ol className="relative space-y-5">
        {article.steps.map((step, index) => (
          <li
            key={step}
            className="animate-fade-up relative flex gap-4"
            style={{ animationDelay: `${120 + index * 60}ms` }}
          >
            {index < article.steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-3.5 top-8 -bottom-5 w-px bg-border"
              />
            )}
            <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-surface text-xs font-semibold text-foreground">
              {index + 1}
            </span>
            <p className="pt-0.5 text-sm leading-6 text-foreground">{step}</p>
          </li>
        ))}
      </ol>

      {action && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl bg-hover p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-secondary-text">
            {help.isGuest
              ? "Sign in to pick up where the guide leaves off."
              : "Ready? Pick up where the guide leaves off."}
          </p>
          <ButtonLink
            to={help.isGuest ? help.signIn(action.to) : action.to}
            state={help.isGuest ? undefined : fromLocation(location)}
            viewTransition
            className="group shrink-0"
          >
            {help.isGuest && <LockIcon aria-hidden="true" className="size-4" />}
            {action.label}
            <ArrowUpRightIcon
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </ButtonLink>
        </div>
      )}
    </RecordSectionCard>
  );
};

const AdjacentLink: FC<{
  article: HelpArticle | null;
  direction: "previous" | "next";
}> = ({ article, direction }) => {
  const help = useHelpRoutes();

  if (!article) return <span className="hidden sm:block" />;
  const next = direction === "next";
  return (
    <Link
      to={help.article(article.id)}
      viewTransition
      className={cn(
        "group flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface p-4 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-foreground/40 hover:shadow-sm",
        next && "flex-row-reverse text-right",
      )}
    >
      {next ? (
        <ArrowRightIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-secondary-text transition-transform group-hover:translate-x-0.5"
        />
      ) : (
        <ArrowLeftIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-secondary-text transition-transform group-hover:-translate-x-0.5"
        />
      )}
      <span className="min-w-0">
        <span className="block text-xs text-secondary-text">
          {next ? "Next guide" : "Previous guide"}
        </span>
        <span className="mt-0.5 block truncate text-sm font-medium text-foreground group-hover:underline">
          {article.question}
        </span>
      </span>
    </Link>
  );
};

const HelpArticleDetails: FC = () => {
  const { articleId } = useParams();
  const { state, retry } = useRecordDetails(
    articleId,
    loadArticle,
    isNotFound,
    HELP_ARTICLE_ERROR,
  );
  const activity = useHelpActivity();
  const help = useHelpRoutes();
  const { recordView } = activity;
  const { hasAccess } = useBrandAccess();
  const location = useLocation();

  const article = state.status === "success" ? state.record : null;
  const loadedId = article?.id;

  useEffect(() => {
    if (loadedId) recordView(loadedId);
  }, [loadedId, recordView]);

  const extras = useMemo(() => {
    if (!article) return null;
    const siblings = getTopicArticles(article.topic);
    const siblingIds = new Set(siblings.map((item) => item.id));
    return {
      siblings,
      related: getRelatedArticles(article).filter(
        (item) => !siblingIds.has(item.id),
      ),
      adjacent: getAdjacentArticles(article),
    };
  }, [article]);

  if (state.status !== "success" || !article || !extras) {
    return (
      <RecordStateView
        state={state.status === "success" ? { status: "loading" } : state}
        noun="Guide"
        id={articleId}
        icon={BookIcon}
        backTo={help.home}
        backLabel="Back to help centre"
        onRetry={retry}
      />
    );
  }

  const topic = topicOf(article);
  const entry = activity.feedback[article.id];
  const contactPreset = getArticleSupportPreset(article, entry);
  const contactPath = getSupportCreatePath({
    ...contactPreset,
    from: `${toAppHelpPath(location.pathname)}${location.search}`,
  });

  return (
    <RecordPage key={article.id}>
      <title>{`${article.question} · Help centre · Supplier Portal`}</title>

      <RecordPageHeader
        eyebrow={topic.label}
        title={article.question}
        reference={getArticleMeta(article)}
        meta={<span>Updated {formatDate(article.updatedAt)}</span>}
        backTo={help.topic(topic.id)}
        actions={<CopyLinkButton articleId={article.id} />}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <section
            aria-label="Quick answer"
            className="animate-fade-up rounded-2xl border border-border bg-surface p-5 sm:p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-secondary-text">
              Quick answer
            </p>
            <p className="mt-2 text-base leading-7 text-foreground">
              {article.summary}
            </p>
          </section>

          <ArticleSteps article={article} brandAccess={hasAccess} />

          {article.tips && article.tips.length > 0 && (
            <div className="space-y-3">
              {article.tips.map((tip) => (
                <RecordCallout
                  key={tip.title}
                  tone={tip.tone}
                  title={tip.title}
                >
                  {tip.text}
                </RecordCallout>
              ))}
            </div>
          )}

          <HelpFeedbackCard
            key={article.id}
            article={article}
            entry={entry}
            onSave={(next) => activity.saveFeedback(article.id, next)}
            onClear={() => activity.clearFeedback(article.id)}
            delay={2}
          />

          {entry?.vote === "no" && (
            <RecordCallout
              tone="info"
              title="Still stuck? We'll take it from here."
            >
              Your feedback is copied into the ticket so you don't have to
              repeat yourself.{" "}
              <Link
                to={help.isGuest ? help.signIn(contactPath) : contactPath}
                viewTransition
                className="font-medium underline underline-offset-2"
              >
                {help.isGuest
                  ? "Sign in to contact support about this guide"
                  : "Contact support about this guide"}
              </Link>
            </RecordCallout>
          )}

          {(extras.adjacent.previous || extras.adjacent.next) && (
            <nav
              aria-label={`More ${topic.label.toLowerCase()} guides`}
              className="grid gap-3 sm:grid-cols-2"
            >
              <AdjacentLink
                article={extras.adjacent.previous}
                direction="previous"
              />
              <AdjacentLink article={extras.adjacent.next} direction="next" />
            </nav>
          )}
        </div>

        <aside aria-label="More help" className="space-y-6 lg:sticky lg:top-36">
          <RecordSectionCard
            title={`In ${topic.label}`}
            description={`Guide ${extras.adjacent.position} of ${extras.adjacent.total}`}
            bodyClassName="px-5 py-3"
            actions={
              <Link
                to={help.topic(topic.id)}
                viewTransition
                className="text-sm font-medium text-foreground underline underline-offset-2"
              >
                All
              </Link>
            }
          >
            <HelpArticleList
              articles={extras.siblings}
              ariaLabel={`${topic.label} guides`}
              currentId={article.id}
              compact
            />
          </RecordSectionCard>

          {extras.related.length > 0 && (
            <RecordSectionCard
              title="Related guides"
              bodyClassName="px-5 py-3"
              delay={1}
            >
              <HelpArticleList
                articles={extras.related}
                ariaLabel="Related guides"
                compact
              />
            </RecordSectionCard>
          )}

          <HelpContactCard title="Still stuck?" preset={contactPreset} />
        </aside>
      </div>
    </RecordPage>
  );
};

export default HelpArticleDetails;
