import { APP_ROUTES } from "@/constants/routes";
import {
  HELP_ARTICLES,
  HELP_CONTEXT,
  HELP_LIMITS,
  HELP_NO_REASON_OPTIONS,
  HELP_TOPICS,
} from "@/features/help-centre/constants";
import type {
  HelpArticle,
  HelpFeedbackEntry,
  HelpFeedbackValues,
  HelpNoReason,
  HelpSearchResult,
  HelpTopic,
  HelpTopicId,
  HelpVote,
} from "@/features/help-centre/types";
import { SUPPORT_LIMITS } from "@/features/support/constants";
import type { SupportTicketPreset } from "@/types/routes.utils.types";
import { findNavItem } from "@/utils/navigation.utils";
import { getHelpArticlePath } from "@/utils/routes";
import { sanitizeSearchQuery } from "@/utils/sanitize.utils";

/* ------------------------------------------------------------------ */
/* Lookups                                                            */
/* ------------------------------------------------------------------ */

const TOPIC_BY_ID = new Map(HELP_TOPICS.map((topic) => [topic.id, topic]));
const ARTICLE_BY_ID = new Map(
  HELP_ARTICLES.map((article) => [article.id, article]),
);

export const isHelpTopicId = (
  value: string | undefined | null,
): value is HelpTopicId => !!value && TOPIC_BY_ID.has(value as HelpTopicId);

export const getHelpTopic = (id: string | undefined | null) =>
  isHelpTopicId(id) ? (TOPIC_BY_ID.get(id) ?? null) : null;

/** Always returns a topic so a bad article topic can't crash a page. */
export const topicOf = (article: HelpArticle): HelpTopic =>
  TOPIC_BY_ID.get(article.topic) ?? HELP_TOPICS[0]!;

export const findHelpArticle = (id: string | undefined | null) =>
  id ? (ARTICLE_BY_ID.get(id) ?? null) : null;

export const getTopicArticles = (
  topicId: HelpTopicId,
  articles: readonly HelpArticle[] = HELP_ARTICLES,
) => articles.filter((article) => article.topic === topicId);

export const countByTopic = (articles: readonly HelpArticle[]) => {
  const counts = new Map<HelpTopicId, number>();
  for (const article of articles)
    counts.set(article.topic, (counts.get(article.topic) ?? 0) + 1);
  return counts;
};

export const getRelatedArticles = (
  article: HelpArticle,
  limit = 3,
): HelpArticle[] => {
  const seen = new Set([article.id]);
  const out: HelpArticle[] = [];
  const add = (candidate: HelpArticle | null | undefined) => {
    if (!candidate || seen.has(candidate.id) || out.length >= limit) return;
    seen.add(candidate.id);
    out.push(candidate);
  };
  article.related?.forEach((id) => add(findHelpArticle(id)));
  getTopicArticles(article.topic).forEach(add);
  return out;
};

export const getAdjacentArticles = (article: HelpArticle) => {
  const siblings = getTopicArticles(article.topic);
  const index = siblings.findIndex((item) => item.id === article.id);
  return {
    previous: index > 0 ? siblings[index - 1]! : null,
    next:
      index >= 0 && index < siblings.length - 1 ? siblings[index + 1]! : null,
    position: index + 1,
    total: siblings.length,
  };
};

/* ------------------------------------------------------------------ */
/* Article meta                                                       */
/* ------------------------------------------------------------------ */

export const readingMinutes = (article: HelpArticle) => {
  const words = [article.summary, ...article.steps]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / HELP_LIMITS.wordsPerMinute));
};

export const getArticleMeta = (article: HelpArticle) => {
  const steps = article.steps.length;
  return `${steps} ${steps === 1 ? "step" : "steps"} · ${readingMinutes(article)} min read`;
};

/** Share of "yes" votes including the supplier's own vote, or null. */
export const helpfulPercent = (
  article: HelpArticle,
  own?: HelpVote | null,
): number | null => {
  const yes = article.votes.yes + (own === "yes" ? 1 : 0);
  const no = article.votes.no + (own === "no" ? 1 : 0);
  const total = yes + no;
  return total === 0 ? null : Math.round((yes / total) * 100);
};

export const canShowAction = (article: HelpArticle, brandAccess: boolean) =>
  !!article.action && (!article.action.brandOnly || brandAccess);

/* ------------------------------------------------------------------ */
/* Search                                                             */
/* ------------------------------------------------------------------ */

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "can",
  "do",
  "does",
  "for",
  "how",
  "i",
  "in",
  "is",
  "it",
  "my",
  "of",
  "on",
  "the",
  "to",
  "what",
  "why",
  "with",
]);

/** Lower-cases and strips accents, so "Crédit" matches "credit". */
export const normalizeText = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

export const cleanQuery = (value: string | null | undefined) =>
  sanitizeSearchQuery(value, HELP_LIMITS.maxQuery);

export const tokenize = (query: string): string[] => {
  const words = normalizeText(cleanQuery(query))
    .split(/[^\p{L}\p{N}]+/u)
    // Single letters match almost everything — ignore them.
    .filter((word) => word.length >= HELP_LIMITS.minWord);
  const meaningful = words.filter((word) => !STOP_WORDS.has(word));
  // "how do I" alone is still a search — fall back to every word.
  return [...new Set(meaningful.length > 0 ? meaningful : words)];
};

const WEIGHTS = {
  question: 4,
  keywords: 3,
  topic: 2,
  summary: 1,
  steps: 0.5,
} as const;

const fieldsOf = (article: HelpArticle) => ({
  question: normalizeText(article.question),
  keywords: normalizeText((article.keywords ?? []).join(" ")),
  topic: normalizeText(topicOf(article).label),
  summary: normalizeText(article.summary),
  steps: normalizeText(article.steps.join(" ")),
});

/** Every word must match somewhere; better fields score higher. */
export const searchHelpArticles = (
  query: string,
  articles: readonly HelpArticle[] = HELP_ARTICLES,
): HelpSearchResult[] => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const results: HelpSearchResult[] = [];
  for (const article of articles) {
    const fields = fieldsOf(article);
    let score = 0;
    let matchedAll = true;
    for (const token of tokens) {
      let tokenScore = 0;
      for (const key of Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[])
        if (fields[key].includes(token)) tokenScore += WEIGHTS[key];
      if (tokenScore === 0) {
        matchedAll = false;
        break;
      }
      score += tokenScore;
    }
    if (matchedAll)
      results.push({ article, score: score + (article.popular ? 0.25 : 0) });
  }

  return results.sort(
    (a, b) =>
      b.score - a.score || a.article.question.localeCompare(b.article.question),
  );
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface HighlightPart {
  text: string;
  match: boolean;
}

export const getHighlightParts = (
  text: string,
  tokens: readonly string[],
): HighlightPart[] => {
  const usable = tokens.filter((token) => token.length > 1);
  if (usable.length === 0 || !text) return [{ text, match: false }];
  const pattern = new RegExp(
    `(${[...usable]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join("|")})`,
    "gi",
  );
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      match: usable.some((token) => normalizeText(part) === token),
    }));
};

/* ------------------------------------------------------------------ */
/* Context ("Help with this page")                                    */
/* ------------------------------------------------------------------ */

export interface HelpContext {
  label: string;
  articles: HelpArticle[];
}

export const getHelpContext = (
  pathname: string,
  brandAccess: boolean,
): HelpContext | null => {
  if (
    pathname === APP_ROUTES.help ||
    pathname.startsWith(`${APP_ROUTES.help}/`)
  )
    return null;
  const item = findNavItem(pathname);
  if (!item || (item.requiresBrandAccess && !brandAccess)) return null;
  const articles = (HELP_CONTEXT[item.id] ?? [])
    .map(findHelpArticle)
    .filter((article): article is HelpArticle => article !== null)
    .slice(0, HELP_LIMITS.contextArticles);
  return articles.length > 0 ? { label: item.label, articles } : null;
};

/* ------------------------------------------------------------------ */
/* Hand-off to support                                                */
/* ------------------------------------------------------------------ */

export const noReasonLabel = (reason: HelpNoReason | undefined) =>
  HELP_NO_REASON_OPTIONS.find((option) => option.value === reason)?.label ??
  "Something else";

const clip = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value;

export const getArticleSupportPreset = (
  article: HelpArticle,
  feedback?: HelpFeedbackEntry | null,
): Omit<SupportTicketPreset, "from"> => {
  const lines = [`I read the guide "${article.question}" but still need help.`];
  if (feedback?.vote === "no") {
    lines.push(`What was wrong: ${noReasonLabel(feedback.reason)}.`);
    if (feedback.comment) lines.push(feedback.comment);
  }
  lines.push("", "What I'm trying to do: ");
  return {
    category: topicOf(article).supportCategory,
    subject: clip(`Help with: ${article.question}`, SUPPORT_LIMITS.maxSubject),
    message: clip(lines.join("\n"), SUPPORT_LIMITS.maxMessage),
  };
};

export const getSearchSupportPreset = (
  query: string,
  topic?: HelpTopic | null,
): Omit<SupportTicketPreset, "from"> => {
  const q = cleanQuery(query);
  return {
    category: topic?.supportCategory ?? "portal_issue",
    subject: q
      ? clip(`Question about: ${q}`, SUPPORT_LIMITS.maxSubject)
      : undefined,
    message: q
      ? clip(
          `I searched the help centre for "${q}" and couldn't find an answer.\n\nWhat I'm trying to do: `,
          SUPPORT_LIMITS.maxMessage,
        )
      : undefined,
  };
};

export const getArticleUrl = (articleId: string) => {
  const path = getHelpArticlePath(articleId, "public");
  return typeof window === "undefined"
    ? path
    : new URL(
        `${import.meta.env.BASE_URL.replace(/\/+$/, "")}${path}`,
        window.location.origin,
      ).toString();
};

export const validateHelpFeedback = (
  values: HelpFeedbackValues,
): Partial<Record<keyof HelpFeedbackValues, string>> => {
  const errors: Partial<Record<keyof HelpFeedbackValues, string>> = {};
  const comment = values.comment.trim();
  if (!values.reason) errors.reason = "Choose what went wrong.";
  if (values.reason === "other" && comment.length < HELP_LIMITS.minComment)
    errors.comment = `Tell us a bit more — at least ${HELP_LIMITS.minComment} characters.`;
  else if (comment.length > HELP_LIMITS.maxComment)
    errors.comment = `Keep it under ${HELP_LIMITS.maxComment} characters.`;
  return errors;
};
