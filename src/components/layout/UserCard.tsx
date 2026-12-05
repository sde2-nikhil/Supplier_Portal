import LanguageSelect from "@/components/common/LanguageSelect";
import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import Avatar from "@/components/ui/Avatar";
import { LogoutIcon } from "@/components/ui/icons";
import { APP_ROUTES, ROUTES } from "@/constants/routes";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import { useAuth } from "@/hooks/useAuth";
import { useFromState } from "@/hooks/useBackNavigation";
import { useStoredImage } from "@/hooks/useStoredImage";
import { type FC } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

interface UserCardProps {
  onNavigate?: () => void;
}

const UserCard: FC<UserCardProps> = ({ onNavigate }) => {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const fromState = useFromState();
  const avatar = useStoredImage(
    session ? IMAGE_STORAGE_KEYS.userAvatar(session.user.mobile) : null,
  );
  if (!session) return null;

  const onProfile = pathname === APP_ROUTES.profile;

  const handleSignOut = () => {
    logout();
    navigate(ROUTES.root, { replace: true, flushSync: true });
  };

  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-border p-3">
      <Link
        to={APP_ROUTES.profile}
        replace={onProfile}
        state={onProfile ? undefined : fromState}
        onClick={onNavigate}
        aria-current={onProfile ? "page" : undefined}
        title="My profile"
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 transition-colors hover:bg-hover aria-[current=page]:bg-hover focus-visible:outline-2 focus-visible:outline-foreground"
      >
        <Avatar name={session.user.name} src={avatar.src} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {session.user.name}
          </p>
          <p className="truncate text-xs text-secondary-text">
            {session.user.roleLabel}
          </p>
        </div>
      </Link>
      <div className="flex items-center gap-1 md:hidden">
        <LanguageSelect variant="icon" />
        <ThemeIconButton />
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        aria-label="Sign out"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-secondary-text transition-colors hover-invert"
      >
        <LogoutIcon className="size-5" />
      </button>
    </div>
  );
};

export default UserCard;
