import PageNotice from "@/components/common/PageNotice";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { ArrowRightIcon, BankIcon, ShieldIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { type FC } from "react";

interface BankAccountsSectionProps {
  companyName: string;
  onRequestChange: () => void;
}

const BankAccountsSection: FC<BankAccountsSectionProps> = ({
  companyName,
  onRequestChange,
}) => {
  return (
    <Panel className="p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-foreground">
          Payment bank account
        </h2>
        <ShieldIcon className="size-6 shrink-0 text-foreground" />
      </div>

      <div className="mt-6 grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-5">
        <div
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary inverted"
        >
          <BankIcon className="size-6" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">Sample Bank · •••• 4028</p>
          <p className="mt-1 wrap-break-word text-sm text-secondary-text">
            Beneficiary: {companyName}
          </p>
          <p className="mt-1 text-sm text-secondary-text">
            USD account · Verified details
          </p>
        </div>

        <Badge
          className="col-start-2 row-start-2 justify-self-start sm:col-start-3 sm:row-start-1"
          dot
          tone="success"
        >
          Approved
        </Badge>
      </div>

      <PageNotice icon={ShieldIcon} className="mt-6">
        Changes take effect only after independent verification and ARB finance
        approval.
      </PageNotice>

      <Button className="mt-5" onClick={onRequestChange} variant="secondary">
        Request bank change
        <ArrowRightIcon className="size-4" />
      </Button>
    </Panel>
  );
};

export default BankAccountsSection;
