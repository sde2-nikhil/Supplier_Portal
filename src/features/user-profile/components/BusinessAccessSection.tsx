import BusinessLogo from "@/components/common/BusinessLogo";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/icons";
import { SUPPLIER_ACCOUNTS } from "@/features/auth/supplierAccounts";
import type { SupplierAccount } from "@/features/auth/types";
import { businessSerivce } from "@/features/business-settings/business.service";
import { BUSINESS_PROFILE_TAB_URL } from "@/features/business-settings/constants";
import { isSameBusiness } from "@/features/business-settings/utils";
import SettingsCard from "@/features/user-profile/components/SettingsCard";
import { SECTION_BY_ID } from "@/features/user-profile/constants";
import { useFromState } from "@/hooks/useBackNavigation";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { cn } from "@/utils/cn";
import { useMemo, type FC } from "react";
import { Link } from "react-router-dom";

interface BusinessAccessSectionProps {
  mobile: string;
  roleLabel: string;
  activeSupplier: SupplierAccount;
  onSwitch: (account: SupplierAccount) => void;
}

const BusinessAccessSection: FC<BusinessAccessSectionProps> = ({
  mobile,
  roleLabel,
  activeSupplier,
  onSwitch,
}) => {
  const { status, show } = useSaveStatus();
  const fromState = useFromState();

  const accounts = useMemo(() => {
    const merged = [
      ...businessSerivce.getProfiles(mobile, activeSupplier),
      ...SUPPLIER_ACCOUNTS,
    ];
    return merged.filter(
      (account, index) =>
        merged.findIndex((other) => isSameBusiness(other, account)) === index,
    );
  }, [mobile, activeSupplier]);

  return (
    <SettingsCard
      section={SECTION_BY_ID["business-access"]}
      description={`You can work in ${accounts.length} ${accounts.length === 1 ? "business" : "businesses"}. Your role applies to each one.`}
      status={status}
      footer={
        <Link
          to={BUSINESS_PROFILE_TAB_URL}
          state={fromState}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          Manage business profiles
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      }
    >
      <ul className="space-y-2">
        {accounts.map((account) => {
          const current = isSameBusiness(account, activeSupplier);
          return (
            <li
              key={`${account.name}:${account.country}`}
              className={cn(
                "flex flex-col gap-3 rounded-xl border p-3 transition-colors sm:flex-row sm:items-center sm:p-4",
                current
                  ? "border-primary bg-hover"
                  : "border-border hover:bg-hover/60",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <BusinessLogo business={account} />
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-semibold text-foreground"
                    title={account.name}
                  >
                    {account.name}
                  </p>
                  <p className="truncate text-xs text-secondary-text">
                    {[account.country, roleLabel].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 pl-13 sm:pl-0">
                <Badge tone={account.verified ? "success" : "warning"} dot>
                  {account.verified ? "Verified" : "Under review"}
                </Badge>
                {current ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                    <CheckCircleIcon className="size-4" />
                    Current
                  </span>
                ) : (
                  <Button
                    variant="secondary"
                    className="h-8 px-3 text-xs"
                    onClick={() => {
                      onSwitch(account);
                      show("success", `Switched to ${account.name}`);
                    }}
                  >
                    Switch
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </SettingsCard>
  );
};

export default BusinessAccessSection;
