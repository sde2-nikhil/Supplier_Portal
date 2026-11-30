import { type FC, type ReactNode } from "react";

interface StatusScreenProps {
  code?: string | number;
  title: string;
  description: string;
  icon?: ReactNode;
  actions?: ReactNode;
  details?: string | null;
}

const StatusScreen: FC<StatusScreenProps> = ({
  code,
  title,
  description,
  icon,
  actions,
  details,
}) => {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-5 py-10 text-center text-foreground">
      <div className="w-full max-w-md">
        {code !== undefined ? (
          <p
            aria-hidden="true"
            className="text-8xl font-bold tracking-tighter text-foreground/10 select-none sm:text-9xl"
          >
            {code}
          </p>
        ) : null}
        {icon ? (
          <div className="mb-4 flex justify-center text-foreground">{icon}</div>
        ) : null}
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-secondary-text sm:text-base">
          {description}
        </p>

        {actions ? (
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {actions}
          </div>
        ) : null}

        {import.meta.env.DEV && details ? (
          <pre className="mt-8 max-h-48 overflow-auto rounded-lg border border-border bg-surface p-3 text-left text-xs text-secondary-text">
            {details}
          </pre>
        ) : null}
      </div>
    </main>
  );
};

export default StatusScreen;
