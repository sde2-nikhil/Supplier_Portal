import { AlertIcon, ChatIcon, LockIcon, SendIcon } from "@/assets/icons/icons";
import ButtonLink from "@/components/ui/ButtonLink";
import TextLink from "@/components/ui/TextLink";
import { ROUTES } from "@/constants/routes";
import { SUPPORT_EMAIL } from "@/features/landing/constants";
import { SUPPORT_TEAMS } from "@/features/support/constants";
import { isSupportCategory } from "@/features/support/utils";
import { useHelpRoutes } from "@/hooks/useHelpRoutes";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { SupportTicketPreset } from "@/types/routes.utils.types";
import { cn } from "@/utils/cn";
import { getSupportCreatePath, toAppHelpPath } from "@/utils/routes";
import { type FC } from "react";
import { useLocation } from "react-router-dom";

interface HelpContactCardProps {
  id?: string;
  title?: string;
  description?: string;
  preset?: Omit<SupportTicketPreset, "from">;
  actionLabel?: string;
  className?: string;
}

const HelpContactCard: FC<HelpContactCardProps> = ({
  id,
  title = "Still need help?",
  description,
  preset = {},
  actionLabel = "Contact support",
  className,
}) => {
  const online = useOnlineStatus();
  const { pathname, search, hash } = useLocation();
  const targeted = !!id && hash === `#${id}`;

  const help = useHelpRoutes();
  const createPath = getSupportCreatePath({
    ...preset,
    from: `${toAppHelpPath(pathname)}${search}`,
  });
  const to = help.isGuest ? help.signIn(createPath) : createPath;
  const team =
    preset.category && isSupportCategory(preset.category)
      ? SUPPORT_TEAMS[preset.category]
      : null;

  return (
    <section
      id={id}
      aria-label={title}
      className={cn(
        "animate-fade-up scroll-mt-24 rounded-2xl border border-dashed border-border bg-surface p-5 transition-[border-color,box-shadow] duration-500",
        targeted && "border-solid border-foreground/40 shadow-lg",
        className,
      )}
    >
      <div className="flex gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-hover">
          <ChatIcon aria-hidden="true" className="size-5 text-foreground" />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">{title}</h2>
          <p className="mt-0.5 text-sm text-secondary-text">
            {description ??
              (team
                ? `${team} usually replies within 2 working days.`
                : "Our supplier support team usually replies within 2 working days.")}
          </p>
        </div>
      </div>

      {online ? (
        <>
          <ButtonLink
            to={to}
            viewTransition
            variant="secondary"
            fullWidth
            className="mt-4"
          >
            {help.isGuest ? (
              <LockIcon aria-hidden="true" className="size-4" />
            ) : (
              <SendIcon aria-hidden="true" className="size-4" />
            )}
            {help.isGuest
              ? `Sign in to ${actionLabel.toLowerCase()}`
              : actionLabel}
          </ButtonLink>
          {help.isGuest && (
            <div className="mt-3 space-y-1 text-center text-xs text-secondary-text">
              {SUPPORT_EMAIL && (
                <p>
                  Can't sign in?{" "}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-foreground underline underline-offset-2"
                  >
                    Email {SUPPORT_EMAIL}
                  </a>
                </p>
              )}
              <p>
                New to ARB?{" "}
                <TextLink to={ROUTES.signup} className="text-xs">
                  Register as a supplier
                </TextLink>
              </p>
            </div>
          )}
        </>
      ) : (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg bg-hover px-3 py-2.5 text-sm text-secondary-text"
        >
          <AlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          You're offline. Guides still work — reconnect to contact support.
        </p>
      )}
    </section>
  );
};

export default HelpContactCard;
