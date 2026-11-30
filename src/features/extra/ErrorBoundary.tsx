import Button from "@/components/ui/Button";
import { RefreshCw, TriangleAlert } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import StatusScreen from "@/features/extra/StatusScreen";
import { isChunkLoadError, toError } from "@/utils/errors";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface FallbackProps {
  error: Error;
  reset: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((props: FallbackProps) => ReactNode);
  onError?: (error: Error, info: ErrorInfo) => void;
  resetKeys?: readonly unknown[];
}

interface ErrorBoundaryState {
  error: Error | null;
}

const keysChanged = (a: readonly unknown[] = [], b: readonly unknown[] = []) =>
  a.length !== b.length || a.some((item, index) => !Object.is(item, b[index]));

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[ErrorBoundary]", error, info.componentStack);
    this.props.onError?.(error, info);
  }

  override componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (
      this.state.error &&
      keysChanged(previous.resetKeys, this.props.resetKeys)
    ) {
      this.reset();
    }
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    const { error } = this.state;

    if (!error) return this.props.children;

    const { fallback } = this.props;

    if (typeof fallback === "function") {
      return fallback({ error, reset: this.reset });
    }

    if (fallback !== undefined) {
      return fallback;
    }

    const outdated = isChunkLoadError(error);

    return (
      <StatusScreen
        icon={<TriangleAlert className="size-10" aria-hidden="true" />}
        title={outdated ? "A new version is available" : "Something went wrong"}
        description={
          outdated
            ? "Part of the app could not be loaded. Reload the page to get the latest version."
            : "An unexpected error occurred. You can try again, or reload the page."
        }
        details={`${error.name}: ${error.message}\n${error.stack ?? ""}`}
        actions={
          <>
            {outdated ? null : (
              <Button onClick={this.reset} variant="secondary">
                Try again
              </Button>
            )}

            <Button onClick={() => window.location.reload()} variant="primary">
              <RefreshCw className="size-4" aria-hidden="true" />
              Reload page
            </Button>

            <a
              href={ROUTES.root}
              className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-foreground hover:bg-hover"
            >
              Go to home
            </a>
          </>
        }
      />
    );
  }
}
