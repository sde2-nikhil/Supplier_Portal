import { helpFeedbackKey, helpRecentKey } from "@/constants/storage.keys";
import {
  helpService,
  parseFeedback,
  parseRecent,
} from "@/features/help-centre/help.service";
import type { HelpFeedbackEntry } from "@/features/help-centre/types";
import { useAuth } from "@/hooks/useAuth";
import { storageService } from "@/services/storage.service";
import { useCallback, useMemo, useSyncExternalStore } from "react";

const GUEST = "guest";

const useStoredString = (key: string) =>
  useSyncExternalStore(
    useCallback((onChange) => storageService.subscribe(key, onChange), [key]),
    () => storageService.getString(key),
    () => null,
  );

export const useHelpActivity = () => {
  const { session } = useAuth();
  const owner = session?.user.mobile ?? GUEST;
  const recentKey = helpRecentKey(owner);
  const feedbackKey = helpFeedbackKey(owner);

  const recentRaw = useStoredString(recentKey);
  const feedbackRaw = useStoredString(feedbackKey);

  const recentIds = useMemo(() => parseRecent(recentRaw), [recentRaw]);
  const feedback = useMemo(() => parseFeedback(feedbackRaw), [feedbackRaw]);

  const recordView = useCallback(
    (articleId: string) => helpService.recordView(recentKey, articleId),
    [recentKey],
  );
  const clearRecent = useCallback(
    () => helpService.clearRecent(recentKey),
    [recentKey],
  );
  const saveFeedback = useCallback(
    (articleId: string, entry: Omit<HelpFeedbackEntry, "at">) =>
      helpService.saveFeedback(feedbackKey, articleId, entry),
    [feedbackKey],
  );
  const clearFeedback = useCallback(
    (articleId?: string) => helpService.clearFeedback(feedbackKey, articleId),
    [feedbackKey],
  );

  return {
    recentIds,
    feedback,
    recordView,
    clearRecent,
    saveFeedback,
    clearFeedback,
  };
};
