import type { BackButtonConfig } from "@/app/types";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { useAuthBack } from "@/hooks/useAuthBack";
import { type FC, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthHeadingProps {
  title: string;
  subtitle?: ReactNode;
  back?: BackButtonConfig;
  children?: ReactNode;
}

const AuthHeading: FC<AuthHeadingProps> = ({
  title,
  subtitle,
  back: backOverride,
  children,
}) => {
  const routeBack = useAuthBack();
  const back = backOverride ?? routeBack;
  const sub = subtitle ?? children;

  return (
    <header>
      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-1">
        <Link
          to={back.to}
          replace={back.replace}
          aria-label={back.label}
          title={back.label}
          className="-ml-2 inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover-invert"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>

        <h1 className="text-balance text-center text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>

        <span aria-hidden="true" />
      </div>

      {sub && (
        <p className="mt-2 text-center text-sm text-secondary-text">{sub}</p>
      )}
    </header>
  );
};

export default AuthHeading;
