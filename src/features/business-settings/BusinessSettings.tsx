import PageHeader from "@/components/common/PageHeader";
import StatusTabs from "@/components/common/StatusTabs";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { isBrandAccessDeniedState } from "@/features/brands/brand.service";
import AddressesSection from "@/features/business-settings/components/AddressesSection";
import BankAccountsSection from "@/features/business-settings/components/BankAccountsSection";
import CategoriesSection from "@/features/business-settings/components/CategoriesSection";
import ProfileSection from "@/features/business-settings/components/ProfileSection";
import TeamMembersSection from "@/features/business-settings/components/TeamMembersSection";
import {
  NOT_PROVIDED,
  SETTINGS_TABS,
} from "@/features/business-settings/constants";
import type {
  ProfileField,
  SettingsTab,
} from "@/features/business-settings/types";
import { isSettingsTab } from "@/features/business-settings/utils";
import { useAuth } from "@/hooks/useAuth";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { useBusinessSettingsModal } from "@/hooks/useBusinessSettingsModal";
import { type FC } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

const BusinessSettings: FC = () => {
  const { session } = useAuth();
  const { openBusinessSettingsModal } = useBusinessSettingsModal();
  const { supplierKey } = useBrandAccess();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const tabParam = searchParams.get("tab");
  const activeTab: SettingsTab = isSettingsTab(tabParam) ? tabParam : "profile";
  const brandAccessDenied = isBrandAccessDeniedState(location.state);

  if (!session) return null;

  const companyName = session.supplier.name.trim() || "Your business";
  const country = session.supplier.country.trim() || NOT_PROVIDED;
  const contactName = session.user.name.trim() || NOT_PROVIDED;
  const roleLabel = session.user.roleLabel.trim() || "Supplier administrator";
  const isVerified = session.supplier.verified;

  const profileFields: ProfileField[] = [
    { label: "Legal business name", value: companyName },
    { label: "Country", value: country },
    { label: "Registration identifier", value: NOT_PROVIDED },
    { label: "Supplier capability", value: NOT_PROVIDED },
    { label: "Primary contact", value: contactName },
    { label: "Contact email", value: NOT_PROVIDED },
    { label: "Preferred currency", value: NOT_PROVIDED },
    {
      label: "Profile status",
      value: isVerified ? "Approved by ARB" : "Under review",
    },
  ];

  const renderActiveSection = () => {
    switch (activeTab) {
      case "profile":
        return (
          <ProfileSection
            companyName={companyName}
            country={country}
            fields={profileFields}
            isVerified={isVerified}
            onRequestUpdate={() =>
              openBusinessSettingsModal({
                type: "profile",
                companyName,
              })
            }
          />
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
        return (
          <CategoriesSection
            accessDenied={brandAccessDenied}
            onRequestBrand={() =>
              openBusinessSettingsModal({ type: "brand", supplierKey })
            }
          />
        );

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

      <StatusTabs
        label="Business settings sections"
        tabs={SETTINGS_TABS}
        value={activeTab}
        onChange={handleTabChange}
      />

      {renderActiveSection()}
    </div>
  );
};

export default BusinessSettings;
