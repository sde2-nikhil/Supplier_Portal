import NotFound from "@/features/extra/NotFound";
import type { FC } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";

const CHUNK_ERROR =
  /dynamically imported module|Importing a module script failed|Loading chunk/i;

const RouteError: FC = () => {
  const error = useRouteError();

  const isChunkError =
    error instanceof Error && CHUNK_ERROR.test(error.message);

  const is404 = isRouteErrorResponse(error) && error.status === 404;

  if (is404) return <NotFound />;

  return (
    <div
      role="alert"
      className="grid min-h-svh place-items-center bg-background p-6 text-center"
    >
      <div>
        <h1 className="text-xl font-semibold text-foreground">
          {isChunkError ? "A new version is available" : "Something went wrong"}
        </h1>
        <p className="mt-2 text-secondary-text">
          {isChunkError
            ? "Reload to get the latest version."
            : "Please reload the page and try again."}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 h-10 rounded-lg border border-primary bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-surface hover:text-foreground"
        >
          Reload
        </button>
      </div>
    </div>
  );
};

export default RouteError;
