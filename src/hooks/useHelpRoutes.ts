import { useAuth } from "@/hooks/useAuth";
import type { HelpScope } from "@/types/routes.utils.types";
import {
  getHelpArticlePath,
  getHelpHomePath,
  getHelpSearchPath,
  getHelpTopicPath,
  getSignInPath,
  isPublicHelpPath,
  toAppHelpPath,
} from "@/utils/routes";
import { useMemo } from "react";
import { useLocation } from "react-router-dom";

export const useHelpRoutes = () => {
  const { session } = useAuth();
  const { pathname, search } = useLocation();
  const scope: HelpScope = isPublicHelpPath(pathname) ? "public" : "app";

  return useMemo(
    () => ({
      scope,
      isGuest: !session,
      home: getHelpHomePath(scope),
      topic: (topicId: string) => getHelpTopicPath(topicId, scope),
      article: (articleId: string) => getHelpArticlePath(articleId, scope),
      search: (query: string) => getHelpSearchPath(query, scope),
      /** Sign in, then continue to `target` (defaults to this page). */
      signIn: (target?: string) =>
        getSignInPath(target ?? `${toAppHelpPath(pathname)}${search}`),
    }),
    [scope, session, pathname, search],
  );
};
