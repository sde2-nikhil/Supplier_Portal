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
} from "@/assets/icons/icons";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import StatusTabs from "@/components/common/StatusTabs";
import StickyBar from "@/components/common/StickyBar";
import RecordCallout from "@/components/record/RecordCallout";
import RecordFeedback from "@/components/record/RecordFeedback";
import RecordPage from "@/components/record/RecordPage";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import { isBrandAccessDeniedState } from "@/features/brands/brand.service";
import AddressesSection from "@/features/business-settings/components/AddressesSection";
import BankAccountsSection from "@/features/business-settings/components/BankAccountsSection";
import BusinessProfilesManager from "@/features/business-settings/components/BusinessProfilesManager";
import CategoriesSection from "@/features/business-settings/components/CategoriesSection";
import ProfileSection from "@/features/business-settings/components/ProfileSection";
import OpenRequestNotice from "@/features/business-settings/components/requests/OpenRequestNotice";
import RequestsSection from "@/features/business-settings/components/requests/RequestsSection";
import BusinessSettingsSkeleton from "@/features/business-settings/components/skeleton/BusinessSettingsSkeleton";
import TeamMembersSection from "@/features/business-settings/components/TeamMembersSection";
import { SETTINGS_TABS } from "@/features/business-settings/constants";
import { REQUEST_FILTER_OPTIONS } from "@/features/business-settings/requestConstants";
import { isOpenRequest } from "@/features/business-settings/requestUtils";
import type {
  BusinessRequestFilter,
  BusinessWorkspace,
  ProfileCompleteness,
  ProfileFieldGroup,
  SettingsTab,
} from "@/features/business-settings/types";
import {
  isBusinessCreatedLocationState,
  isProvided,
  isSettingsTab,
} from "@/features/business-settings/utils";
import { useBusinessContext } from "@/hooks/useBusinessContext";
import { useBusinessWorkspace } from "@/hooks/useBusinessWorkspace";
import { cn } from "@/utils/cn";
import { CURRENCIES } from "@/utils/currency.utils";
import { formatDate } from "@/utils/format.utils";
import { readNotice } from "@/utils/notice.utils";
import {
  getBusinessRequestCreatePath,
  getBusinessRequestPath,
} from "@/utils/routes";
import { toMailtoHref } from "@/utils/sanitize.utils";
import {
  markTabDirection,
  SUPPORTS_VIEW_TRANSITIONS,
} from "@/utils/tabTransition";
import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

const isRequestFilter = (
  value: string | null,
): value is BusinessRequestFilter =>
  REQUEST_FILTER_OPTIONS.some((option) => option.value === value);

const BusinessSettings: FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, retry, apply } = useBusinessWorkspace();
  const workspace: BusinessWorkspace | null =
    state.status === "success" ? state.record : null;
  const business = useBusinessContext(workspace?.profileDetails);

  const [notice, setNotice] = useState<string | null>(() =>
    readNotice(location.state),
  );
  useEffect(() => {
    if (readNotice(location.state))
      navigate(".", { replace: true, state: null });
  }, [location.state, navigate]);

  const tabParam = searchParams.get("tab");
  const activeTab: SettingsTab = isSettingsTab(tabParam)
    ? tabParam
    : "business-profile";
  const filterParam = searchParams.get("filter");
  const requestFilter: BusinessRequestFilter = isRequestFilter(filterParam)
    ? filterParam
    : "all";

  const brandAccessDenied = isBrandAccessDeniedState(location.state);
  const createdBusiness = isBusinessCreatedLocationState(location.state)
    ? location.state.createdBusiness
    : null;

  if (!business) return null;
  const { session, activeSupplier, profiles, savedBusiness, context } =
    business;

  const needsReply =
    workspace?.requests.filter(
      (request) => request.status === "info_requested",
    ) ?? [];
  const openRequests = workspace?.requests.filter(isOpenRequest) ?? [];
  const openOf = (kind: "profile" | "bank") =>
    openRequests.find((request) => request.kind === kind);

  const tabs = SETTINGS_TABS.map((tab) =>
    tab.value === "requests" && openRequests.length > 0
      ? { ...tab, count: openRequests.length }
      : tab,
  );

  const currencyLabel =
    CURRENCIES.find((c) => c.value === context.details.currency)?.label ??
    context.details.currency;
  const contactEmail = context.details.contactEmail || undefined;

  const profileGroups: ProfileFieldGroup[] = [
    {
      id: "company",
      title: "Company details",
      description: "Legal identity of this business on ARB.",
      fields: [
        {
          label: "Legal business name",
          value: context.companyName,
          icon: BuildingIcon,
        },
        {
          label: "Country of registration",
          value: context.country,
          icon: GlobeIcon,
        },
        {
          label: "Registration identifier",
          value: context.details.registrationIdentifier || undefined,
          icon: DocumentIcon,
        },
        {
          label: "Profile status",
          value: context.isVerified ? "Approved by ARB" : "Under review",
          icon: ShieldIcon,
        },
        {
          label: "What you supply",
          value: context.details.capability || undefined,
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
          value: context.details.contactName,
          icon: ChatIcon,
        },
        {
          label: "Contact email",
          value: contactEmail,
          icon: MailIcon,
          href: toMailtoHref(contactEmail),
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

  const handleTabChange = (
    tab: SettingsTab,
    filter: BusinessRequestFilter = "all",
  ) => {
    if (tab === activeTab) return;
    const index = (value: SettingsTab) =>
      SETTINGS_TABS.findIndex((item) => item.value === value);
    markTabDirection(index(activeTab), index(tab));
    setNotice(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", tab);
        if (filter === "all") next.delete("filter");
        else next.set("filter", filter);
        return next;
      },
      { replace: true, viewTransition: true },
    );
  };

  const handleFilterChange = (filter: BusinessRequestFilter) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (filter === "all") next.delete("filter");
        else next.set("filter", filter);
        return next;
      },
      { replace: true },
    );

  const renderWorkspaceSection = (data: BusinessWorkspace) => {
    switch (activeTab) {
      case "business-profile": {
        const openProfile = openOf("profile");
        return (
          <>
            <BusinessProfilesManager
              activeSupplier={activeSupplier}
              profiles={profiles}
              onSelect={business.switchSupplier}
            />
            {openProfile && <OpenRequestNotice request={openProfile} />}
            <ProfileSection
              key={activeSupplier.id}
              logoKey={IMAGE_STORAGE_KEYS.businessLogo(
                session.user.mobile,
                session.supplier,
              )}
              companyName={context.companyName}
              country={context.country}
              currency={
                savedBusiness || data.profileDetails.currency
                  ? context.details.currency
                  : undefined
              }
              memberSince={
                savedBusiness ? formatDate(savedBusiness.createdAt) : undefined
              }
              groups={profileGroups}
              completeness={completeness}
              isVerified={context.isVerified}
              onRequestUpdate={() =>
                navigate(
                  openProfile
                    ? getBusinessRequestPath(openProfile.id)
                    : getBusinessRequestCreatePath("profile"),
                  { viewTransition: true },
                )
              }
            />
          </>
        );
      }
      case "addresses":
        return <AddressesSection workspace={data} />;
      case "bank-accounts":
        return (
          <BankAccountsSection
            workspace={data}
            onUpdated={(next, message) => {
              apply(next);
              setNotice(message);
            }}
            onReload={retry}
          />
        );
      case "team-members":
        return (
          <TeamMembersSection
            workspace={data}
            companyName={context.companyName}
          />
        );
      case "requests":
        return (
          <RequestsSection
            requests={data.requests}
            filter={requestFilter}
            onFilterChange={handleFilterChange}
          />
        );
      default:
        return null;
    }
  };

  const renderActiveSection = () => {
    if (activeTab === "categories")
      return <CategoriesSection accessDenied={brandAccessDenied} />;
    if (state.status === "error")
      return <ErrorState message={state.message} onRetry={retry} />;
    if (!workspace) return <BusinessSettingsSkeleton activeTab={activeTab} />;
    return renderWorkspaceSection(workspace);
  };

  return (
    <RecordPage>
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

      <RecordFeedback notice={notice} error={null} onReload={retry} />

      {needsReply.length > 0 && activeTab !== "requests" && (
        <RecordCallout
          tone="danger"
          title={
            needsReply.length === 1
              ? `ARB is waiting for your reply on ${needsReply[0]?.id}`
              : `ARB is waiting for your reply on ${needsReply.length} requests`
          }
        >
          <button
            type="button"
            className="font-medium underline-offset-2 hover:underline focus-visible:underline"
            onClick={() =>
              needsReply.length === 1 && needsReply[0]
                ? navigate(getBusinessRequestPath(needsReply[0].id), {
                    viewTransition: true,
                  })
                : handleTabChange("requests", "needs_action")
            }
          >
            {needsReply.length === 1
              ? "Open the request"
              : "Show requests that need a reply"}
          </button>
        </RecordCallout>
      )}

      <StickyBar resetKey={activeTab} className="py-0 my-0">
        <StatusTabs
          label="Business settings sections"
          tabs={tabs}
          value={activeTab}
          onChange={handleTabChange}
        />
      </StickyBar>

      <div
        key={activeTab}
        className={cn(
          "settings-panel space-y-6",
          !SUPPORTS_VIEW_TRANSITIONS && "motion-safe:animate-fade-up",
        )}
      >
        {renderActiveSection()}
      </div>
    </RecordPage>
  );
};

export default BusinessSettings;
