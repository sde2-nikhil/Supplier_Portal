import BackButton from "@/components/common/BackButton";
import PageHeader from "@/components/common/PageHeader";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";
import { APP_ROUTES, ROUTES } from "@/constants/routes";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import AccountManagementSection from "@/features/user-profile/components/AccountManagementSection";
import AccountPreferencesSection from "@/features/user-profile/components/AccountPreferencesSection";
import ActiveSessionsSection from "@/features/user-profile/components/ActiveSessionsSection";
import BusinessAccessSection from "@/features/user-profile/components/BusinessAccessSection";
import LoginSecuritySection from "@/features/user-profile/components/LoginSecuritySection";
import NotificationPreferencesSection from "@/features/user-profile/components/NotificationPreferencesSection";
import PersonalInfoSection from "@/features/user-profile/components/PersonalInfoSection";
import ProfileHero from "@/features/user-profile/components/ProfileHero";
import ProfileSectionNav from "@/features/user-profile/components/ProfileSectionNav";
import RegionalSettingsSection from "@/features/user-profile/components/RegionalSettingsSection";
import { PROFILE_SECTIONS } from "@/features/user-profile/constants";
import { useUserProfile } from "@/features/user-profile/profile.service";
import type {
  PersonalInfoValues,
  ProfileSectionId,
} from "@/features/user-profile/types";
import { downloadJson, scrollToSection } from "@/features/user-profile/utils";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useAuth } from "@/hooks/useAuth";
import { useStoredImage } from "@/hooks/useStoredImage";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
} from "react";
import { useBlocker, useLocation, useNavigate } from "react-router-dom";

const SECTION_IDS = PROFILE_SECTIONS.map((section) => section.id);

const MyProfile: FC = () => {
  const { session, logout, switchSupplier, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mobile = session?.user.mobile ?? null;
  const { profile, update } = useUserProfile(mobile);
  const avatar = useStoredImage(
    mobile ? IMAGE_STORAGE_KEYS.userAvatar(mobile) : null,
  );
  const { active, select } = useActiveSection<ProfileSectionId>(SECTION_IDS);

  const [personalDirty, setPersonalDirty] = useState(false);

  const allowLeaveRef = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      personalDirty &&
      !allowLeaveRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!personalDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [personalDirty]);

  const initialHash = location.hash.slice(1);

  useEffect(() => {
    if (!SECTION_IDS.includes(initialHash as ProfileSectionId)) return;
    const frame = requestAnimationFrame(() => {
      select(initialHash as ProfileSectionId);
      scrollToSection(initialHash);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeSupplier = useMemo(
    () =>
      session
        ? {
            ...session.supplier,
            id: `${session.supplier.name}:${session.supplier.country}`,
          }
        : null,
    [session],
  );

  const handleSectionSelect = useCallback(
    (id: ProfileSectionId) => {
      select(id);
      scrollToSection(id);
    },
    [select],
  );

  const handlePersonalSave = useCallback(
    (values: PersonalInfoValues) => {
      const nameSaved = updateUser({ name: values.name });
      const profileSaved = update({
        jobTitle: values.jobTitle,
        email: values.email,
        ...(values.email ? {} : { twoStepEnabled: false }),
      });
      return nameSaved && profileSaved;
    },
    [update, updateUser],
  );

  const handleSignOut = () => {
    allowLeaveRef.current = true;
    logout();
    navigate(ROUTES.root, { replace: true, flushSync: true });
  };

  if (!session || !mobile || !activeSupplier) return null;

  const handleDownload = () =>
    downloadJson(
      `supplier-portal-profile-${new Date().toISOString().slice(0, 10)}.json`,
      {
        exportedAt: new Date().toISOString(),
        user: {
          name: session.user.name,
          mobile: session.user.mobile,
          role: session.user.roleLabel,
          hasProfilePhoto: Boolean(avatar.src),
        },
        activeBusiness: session.supplier,
        profile: {
          ...profile,
          otherSessions: profile.otherSessions.length,
        },
      },
    );

  return (
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>My profile · Supplier Portal</title>

      <BackButton fallback={APP_ROUTES.overview} fallbackLabel="Overview" />

      <PageHeader
        eyebrow="Your account"
        title="My profile"
        description="Manage your personal details, security and preferences."
      />

      <ProfileHero
        name={session.user.name}
        roleLabel={session.user.roleLabel}
        businessName={session.supplier.name}
        mobile={mobile}
        email={profile.email}
        jobTitle={profile.jobTitle}
        twoStepEnabled={profile.twoStepEnabled}
        avatarSrc={avatar.src}
        onAvatarSave={avatar.save}
        onAvatarRemove={avatar.remove}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <ProfileSectionNav active={active} onSelect={handleSectionSelect} />

        <div className="min-w-0 space-y-6">
          <PersonalInfoSection
            name={session.user.name}
            mobile={mobile}
            roleLabel={session.user.roleLabel}
            profile={profile}
            onSave={handlePersonalSave}
            onDirtyChange={setPersonalDirty}
          />

          <LoginSecuritySection
            mobile={mobile}
            sessionExpiresAt={session.expiresAt}
            profile={profile}
            onUpdate={update}
          />

          <NotificationPreferencesSection profile={profile} onUpdate={update} />

          <RegionalSettingsSection profile={profile} onUpdate={update} />

          <BusinessAccessSection
            mobile={mobile}
            roleLabel={session.user.roleLabel}
            activeSupplier={activeSupplier}
            onSwitch={switchSupplier}
          />

          <ActiveSessionsSection
            profile={profile}
            sessionExpiresAt={session.expiresAt}
            onUpdate={update}
          />

          <AccountPreferencesSection profile={profile} onUpdate={update} />
          <AccountManagementSection
            profile={profile}
            onUpdate={update}
            onDownload={handleDownload}
            onSignOut={handleSignOut}
          />
        </div>
      </div>

      <LeaveConfirmDialog
        open={blocker.state === "blocked"}
        title="Discard your changes?"
        description="Your personal information has unsaved edits."
        note="Leaving now keeps your previously saved details."
        onStay={() => blocker.reset?.()}
        onLeave={() => blocker.proceed?.()}
      />
    </div>
  );
};

export default MyProfile;
