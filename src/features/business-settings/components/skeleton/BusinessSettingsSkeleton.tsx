import AddressesSkeleton from "@/features/business-settings/components/skeleton/AddressesSkeleton";
import BankAccountsSkeleton from "@/features/business-settings/components/skeleton/BankAccountsSkeleton";
import CategoriesSkeleton from "@/features/business-settings/components/skeleton/CategoriesSkeleton";
import ProfileSkeleton from "@/features/business-settings/components/skeleton/ProfileSkeleton";
import TeamMembersSkeleton from "@/features/business-settings/components/skeleton/TeamMembersSkeleton";
import { TAB_LABELS } from "@/features/business-settings/constants";
import type { SettingsTab } from "@/features/business-settings/types";
import { type FC, type ReactNode } from "react";

interface BusinessSettingsSkeletonProps {
  activeTab: SettingsTab;
}

const BusinessSettingsSkeleton: FC<BusinessSettingsSkeletonProps> = ({
  activeTab,
}) => {
  let section: ReactNode;

  switch (activeTab) {
    case "business-profile":
      section = <ProfileSkeleton />;
      break;
    case "addresses":
      section = <AddressesSkeleton />;
      break;
    case "bank-accounts":
      section = <BankAccountsSkeleton />;
      break;
    case "team-members":
    case "requests":
      section = <TeamMembersSkeleton />;
      break;
    case "categories":
      section = <CategoriesSkeleton />;
      break;
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={`Loading ${TAB_LABELS[activeTab]}`}
      className="space-y-6"
    >
      {section}
      <span className="sr-only">Loading {TAB_LABELS[activeTab]}…</span>
    </div>
  );
};

export default BusinessSettingsSkeleton;
