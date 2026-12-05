import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import StatusTabs from "@/components/common/StatusTabs";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import {
  BuildingIcon,
  ChatIcon,
  CheckCircleIcon,
  CloseIcon,
  CubeIcon,
  DocumentIcon,
  GlobeIcon,
  MailIcon,
  ShieldIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import { isBrandAccessDeniedState } from "@/features/brands/brand.service";
import { businessSerivce } from "@/features/business-settings/business.service";
import AddressesSection from "@/features/business-settings/components/AddressesSection";
import BankAccountsSection from "@/features/business-settings/components/BankAccountsSection";
import BusinessProfilesManager from "@/features/business-settings/components/BusinessProfilesManager";
import CategoriesSection from "@/features/business-settings/components/CategoriesSection";
import ProfileSection from "@/features/business-settings/components/ProfileSection";
import TeamMembersSection from "@/features/business-settings/components/TeamMembersSection";
import {
  NOT_PROVIDED,
  SETTINGS_TABS,
} from "@/features/business-settings/constants";
import type {
  ProfileCompleteness,
  ProfileFieldGroup,
  SettingsTab,
} from "@/features/business-settings/types";
import {
  isBusinessCreatedLocationState,
  isProvided,
  isSameBusiness,
  isSettingsTab,
} from "@/features/business-settings/utils";
import { useAuth } from "@/hooks/useAuth";
import { useBusinessSettingsModal } from "@/hooks/useBusinessSettingsModal";
import { CURRENCIES } from "@/utils/currency.utils";
import { formatDate } from "@/utils/format.utils";
import { type FC } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

const BusinessSettings: FC = () => {
  const { session, switchSupplier } = useAuth();
  const { openBusinessSettingsModal } = useBusinessSettingsModal();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const tabParam = searchParams.get("tab");
  const activeTab: SettingsTab = isSettingsTab(tabParam)
    ? tabParam
    : "business-profile";
  const brandAccessDenied = isBrandAccessDeniedState(location.state);
  const createdBusiness = isBusinessCreatedLocationState(location.state)
    ? location.state.createdBusiness
    : null;

  if (!session) return null;

  const activeSupplier = {
    ...session.supplier,
    id: `${session.supplier.name}:${session.supplier.country}`,
  };

  const businessProfiles = businessSerivce.getProfiles(
    session.user.mobile,
    activeSupplier,
  );

  const activeBusiness = businessProfiles.find((profile) =>
    isSameBusiness(profile, session.supplier),
  );

  const savedBusiness = activeBusiness?.createdAt ? activeBusiness : undefined;

  const companyName = session.supplier.name.trim() || "Your business";
  const country = session.supplier.country.trim() || NOT_PROVIDED;
  const contactName = session.user.name.trim() || NOT_PROVIDED;
  const roleLabel = session.user.roleLabel.trim() || "Supplier administrator";
  const isVerified = session.supplier.verified;

  const currencyLabel = savedBusiness
    ? (CURRENCIES.find((c) => c.value === savedBusiness.currency)?.label ??
      savedBusiness.currency)
    : undefined;
  const contactEmail = savedBusiness?.contactEmail;

  const profileGroups: ProfileFieldGroup[] = [
    {
      id: "company",
      title: "Company details",
      description: "Legal identity of this business on ARB.",
      fields: [
        {
          label: "Legal business name",
          value: companyName,
          icon: BuildingIcon,
        },
        { label: "Country of registration", value: country, icon: GlobeIcon },
        {
          label: "Registration identifier",
          value: savedBusiness?.registrationIdentifier,
          icon: DocumentIcon,
        },
        {
          label: "Profile status",
          value: isVerified ? "Approved by ARB" : "Under review",
          icon: ShieldIcon,
        },
        {
          label: "What you supply",
          value: savedBusiness?.capability,
          icon: CubeIcon,
          wide: true,
        },
      ],
    },
    {
      id: "contact",
      title: "Contact & payments",
      description: "Who ARB contacts and how you invoice.",
      fields: [
        {
          label: "Primary contact",
          value: savedBusiness?.contactName || contactName,
          icon: ChatIcon,
        },
        {
          label: "Contact email",
          value: contactEmail,
          icon: MailIcon,
          href: contactEmail ? `mailto:${contactEmail}` : undefined,
        },
        {
          label: "Preferred currency",
          value: currencyLabel,
          icon: WalletIcon,
          wide: true,
        },
      ],
    },
  ];

  const allFields = profileGroups.flatMap((group) => group.fields);

  const completeness: ProfileCompleteness = {
    done: allFields.filter((field) => isProvided(field.value)).length,
    total: allFields.length,
    missing: allFields
      .filter((field) => !isProvided(field.value))
      .map((field) => field.label.toLowerCase()),
  };

  const dismissCreatedNotice = () =>
    navigate(
      { pathname: location.pathname, search: location.search },
      { replace: true, state: null },
    );

  const renderActiveSection = () => {
    switch (activeTab) {
      case "business-profile":
        return (
          <>
            <BusinessProfilesManager
              activeSupplier={activeSupplier}
              profiles={businessProfiles}
              onSelect={switchSupplier}
            />
            <ProfileSection
              key={activeSupplier.id}
              logoKey={IMAGE_STORAGE_KEYS.businessLogo(
                session.user.mobile,
                session.supplier,
              )}
              companyName={companyName}
              country={country}
              currency={savedBusiness?.currency}
              memberSince={
                savedBusiness ? formatDate(savedBusiness.createdAt) : undefined
              }
              groups={profileGroups}
              completeness={completeness}
              isVerified={isVerified}
              onRequestUpdate={() =>
                openBusinessSettingsModal({
                  type: "profile",
                  companyName,
                })
              }
            />
          </>
        );

      case "addresses":
        return (
          <AddressesSection
            country={country}
            onAdd={() =>
              openBusinessSettingsModal({
                type: "address",
                action: "add",
                country,
              })
            }
            onEdit={(address) =>
              openBusinessSettingsModal({
                type: "address",
                action: "edit",
                country,
                address,
              })
            }
          />
        );

      case "bank-accounts":
        return (
          <BankAccountsSection
            companyName={companyName}
            onRequestChange={() =>
              openBusinessSettingsModal({
                type: "bank",
                companyName,
              })
            }
          />
        );

      case "team-members":
        return (
          <TeamMembersSection
            companyName={companyName}
            contactName={contactName}
            roleLabel={roleLabel}
            onInvite={() => openBusinessSettingsModal({ type: "invite" })}
            onManage={(member) =>
              openBusinessSettingsModal({ type: "manage", member })
            }
          />
        );

      case "categories":
        return <CategoriesSection accessDenied={brandAccessDenied} />;

      default:
        return null;
    }
  };

  const handleTabChange = (tab: SettingsTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", tab);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Business settings · Supplier Portal</title>

      <PageHeader
        eyebrow="Your business"
        title="Business settings"
        description="Manage your company profile, payment details and team access."
      />

      {createdBusiness && (
        <div className="flex items-start gap-2 motion-safe:animate-fade-up">
          <PageNotice
            icon={CheckCircleIcon}
            tone="success"
            className="min-w-0 flex-1"
          >
            <span className="font-semibold">{createdBusiness}</span> was created
            and is now your active workspace. ARB will review it shortly.
          </PageNotice>
          <button
            type="button"
            onClick={dismissCreatedNotice}
            aria-label="Dismiss message"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-secondary-text transition-colors hover-invert"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}

      <StatusTabs
        label="Business settings sections"
        tabs={SETTINGS_TABS}
        value={activeTab}
        onChange={handleTabChange}
      />

      <div key={activeTab} className="space-y-6 motion-safe:animate-fade-up">
        {renderActiveSection()}
      </div>
    </div>
  );
};

export default BusinessSettings;
