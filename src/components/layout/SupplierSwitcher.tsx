import FilterSelect, { type FilterOption } from "@/components/ui/FilterSelect";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SUPPLIER_ACCOUNTS } from "@/features/auth/supplierAccounts";
import { APP_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { useMemo, type FC } from "react";
import { Link } from "react-router-dom";
import { businessSerivce } from "@/features/business-settings/business.service";

const SupplierSwitcher: FC = () => {
  const { session, switchSupplier } = useAuth();

  const accounts = useMemo(() => {
    if (!session) return [...SUPPLIER_ACCOUNTS];

    const profiles = businessSerivce.getProfiles(session.user.mobile, {
      ...session.supplier,
      id: "current-supplier",
    });

    const merged = [...SUPPLIER_ACCOUNTS, ...profiles];

    return merged.filter(
      (account, index) =>
        merged.findIndex(
          (candidate) =>
            candidate.name === account.name &&
            candidate.country === account.country,
        ) === index,
    );
  }, [session]);

  const selectedAccount = accounts.find(
    (account) =>
      account.name === session?.supplier.name &&
      account.country === session?.supplier.country,
  );

  const options: readonly FilterOption<string>[] = accounts.map((account) => ({
    value: account.id,
    label: `${account.name} · ${account.country}`,
  }));

  if (!session || !selectedAccount) return null;

  return (
    <FilterSelect
      value={selectedAccount.id}
      onChange={(id) => {
        const account = accounts.find((item) => item.id === id);
        if (account && account.id !== "current-supplier") {
          switchSupplier(account);
        }
      }}
      options={options}
      label="Current supplier"
      isIcon={false}
      density="compact"
      containerClassName="w-[min(15rem,52vw)] sm:w-64"
      footer={
        <Link
          to={APP_ROUTES.rfqs}
          className="flex min-h-9 items-center justify-between gap-2 rounded-md px-2 text-xs font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary"
        >
          View enquiries
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
      }
    />
  );
};

export default SupplierSwitcher;
