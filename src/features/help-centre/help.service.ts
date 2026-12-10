import { HELP_ARTICLES, HELP_LIMITS } from "@/features/help-centre/constants";
import type {
  HelpArticle,
  HelpFeedbackEntry,
  HelpFeedbackMap,
  HelpNoReason,
  HelpVote,
} from "@/features/help-centre/types";
import {
  findHelpArticle,
  validateHelpFeedback,
} from "@/features/help-centre/utils";
import {
  PoServiceError,
  poStore,
} from "@/features/purchase-order/purchaseOrders.service";
import { storageService } from "@/services/storage.service";

let failNextLoad = false;

const maybeFail = () => {
  if (!failNextLoad) return;
  failNextLoad = false;
  throw new PoServiceError(
    "stale",
    "The help centre is temporarily unavailable.",
  );
};

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const VOTES: readonly HelpVote[] = ["yes", "no"];
const REASONS: readonly HelpNoReason[] = [
  "unclear",
  "not_answered",
  "outdated",
  "other",
];

const isFeedbackEntry = (value: unknown): value is HelpFeedbackEntry => {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<HelpFeedbackEntry>;
  return (
    VOTES.includes(entry.vote as HelpVote) &&
    typeof entry.at === "string" &&
    (entry.reason === undefined ||
      REASONS.includes(entry.reason as HelpNoReason)) &&
    (entry.comment === undefined || typeof entry.comment === "string")
  );
};

export const parseRecent = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return isStringArray(value)
      ? value
          .filter((id) => findHelpArticle(id) !== null)
          .slice(0, HELP_LIMITS.maxRecent)
      : [];
  } catch {
    return [];
  }
};

export const parseFeedback = (raw: string | null): HelpFeedbackMap => {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value))
      return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        ([id, entry]) => findHelpArticle(id) !== null && isFeedbackEntry(entry),
      ),
    ) as HelpFeedbackMap;
  } catch {
    return {};
  }
};

export const helpService = {
  getArticles(signal?: AbortSignal): Promise<readonly HelpArticle[]> {
    return poStore.wait(HELP_ARTICLES, 450, signal).then((articles) => {
      maybeFail();
      return articles;
    });
  },

  async getArticle(id: string, signal?: AbortSignal): Promise<HelpArticle> {
    await poStore.wait(undefined, 300, signal);
    maybeFail();
    const article = findHelpArticle(id);
    if (!article)
      throw new PoServiceError("not_found", `Help guide ${id} was not found.`);
    return article;
  },

  recordView(key: string, articleId: string) {
    if (!findHelpArticle(articleId)) return;
    const current = parseRecent(storageService.getString(key));
    if (current[0] === articleId) return;
    storageService.set(
      key,
      [articleId, ...current.filter((id) => id !== articleId)].slice(
        0,
        HELP_LIMITS.maxRecent,
      ),
    );
  },

  clearRecent(key: string) {
    storageService.remove(key);
  },

  async saveFeedback(
    key: string,
    articleId: string,
    entry: Omit<HelpFeedbackEntry, "at">,
  ): Promise<HelpFeedbackEntry> {
    if (!findHelpArticle(articleId))
      throw new PoServiceError("not_found", "This guide no longer exists.");
    if (entry.vote === "no") {
      const first = Object.values(
        validateHelpFeedback({
          reason: entry.reason ?? "",
          comment: entry.comment ?? "",
        }),
      )[0];
      if (first) throw new PoServiceError("validation", first);
    }
    await poStore.wait(undefined, 400);
    maybeFail();

    const saved: HelpFeedbackEntry = {
      vote: entry.vote,
      at: new Date().toISOString(),
      ...(entry.vote === "no"
        ? {
            reason: entry.reason,
            comment: entry.comment?.trim() || undefined,
          }
        : {}),
    };
    const all = parseFeedback(storageService.getString(key));
    storageService.set(key, { ...all, [articleId]: saved });
    return saved;
  },

  clearFeedback(key: string, articleId?: string) {
    if (!articleId) {
      storageService.remove(key);
      return;
    }
    const all = { ...parseFeedback(storageService.getString(key)) };
    delete all[articleId];
    storageService.set(key, all);
  },

  failNextLoad() {
    failNextLoad = true;
  },
};
