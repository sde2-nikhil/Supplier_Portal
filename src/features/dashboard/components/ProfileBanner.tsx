import { ArrowRightIcon } from "@/components/ui/icons";
import { APP_ROUTES } from "@/constants/routes";
import { type FC } from "react";
import { Link } from "react-router-dom";

interface ProfileBannerProps {
  verified: boolean;
}

const ProfileBanner: FC<ProfileBannerProps> = ({ verified }) => {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border inverted px-5 py-3.5 text-sm"
    >
      <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full bg-foreground"
        />
        <strong className="font-semibold text-foreground">
          {verified
            ? "Your business profile is verified"
            : "Your business profile is under review"}
        </strong>
        <span className="text-secondary-text">
          {verified
            ? "You’re ready to do business with ARB."
            : "We’ll let you know once it’s verified."}
        </span>
      </p>
      <Link
        to={APP_ROUTES.settings}
        className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
      >
        View profile
        <ArrowRightIcon className="size-4" />
      </Link>
    </div>
  );
};

export default ProfileBanner;
