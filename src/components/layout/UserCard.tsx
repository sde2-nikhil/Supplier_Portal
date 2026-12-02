import LanguageSelect from "@/components/common/LanguageSelect";
import { ThemeIconButton } from "@/components/common/ThemeIconButton";
import Avatar from "@/components/ui/Avatar";
import { LogoutIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { type FC } from "react";
import { useNavigate } from "react-router-dom";

const UserCard: FC = () => {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  if (!session) return null;

  const handleSignOut = () => {
    logout();
    navigate(ROUTES.root, { replace: true, flushSync: true });
  };

  return (
    <div className="flex shrink-0 items-center gap-3 border-t border-border p-4">
      <Avatar name={session.user.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {session.user.name}
        </p>
        <p className="truncate text-xs text-secondary-text">
          {session.user.roleLabel}
        </p>
      </div>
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
