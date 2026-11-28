import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { MapPinIcon, PlusIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import type { BusinessAddress } from "@/features/business-settings/types";
import { type FC } from "react";

interface AddressesSectionProps {
  country: string;
  onAdd: () => void;
  onEdit: (address: BusinessAddress) => void;
}

const AddressesSection: FC<AddressesSectionProps> = ({
  country,
  onAdd,
  onEdit,
}) => {
  const address: BusinessAddress = {
    label: "Registered office",
    address: "Sample Industrial Road",
    city: "Shenzhen, Guangdong",
    postalCode: "",
    country,
  };

  const addressText = [
    address.address,
    address.city,
    address.country !== "Not provided" ? address.country : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          Your addresses
        </h2>

        <Button className="shrink-0" variant="secondary" onClick={onAdd}>
          <PlusIcon className="size-4" />
          Add address
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-4 rounded-lg border border-border p-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:p-5">
        <div
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary inverted"
        >
          <MapPinIcon className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-foreground">Registered office</h3>
          <p className="mt-1 wrap-break-word text-sm text-secondary-text">
            {addressText}
          </p>
          <Badge className="mt-3" tone="success">
            Registered &amp; dispatch address
          </Badge>
        </div>

        <Button
          className="col-start-2 justify-self-start sm:col-start-3"
          onClick={() => onEdit(address)}
          variant="secondary"
        >
          Request edit
        </Button>
      </div>
    </Panel>
  );
};

export default AddressesSection;
