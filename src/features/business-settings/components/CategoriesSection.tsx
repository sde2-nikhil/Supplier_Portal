import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import { BRANDS, CATEGORIES } from "@/features/business-settings/constants";
import { type FC } from "react";

interface CategoriesSectionProps {
  onEditCategories: () => void;
  onRequestBrand: () => void;
}

const CategoriesSection: FC<CategoriesSectionProps> = ({
  onEditCategories,
  onRequestBrand,
}) => {
  return (
    <Panel className="p-5 sm:p-6">
      <section aria-labelledby="supply-categories-heading">
        <h2
          className="text-lg font-semibold text-foreground"
          id="supply-categories-heading"
        >
          What you supply
        </h2>
        <p className="mt-2 text-sm text-secondary-text">
          Your categories help ARB send relevant enquiries.
        </p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <li key={category}>
              <Badge tone="success">{category}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="brands-heading" className="mt-7">
        <h2 className="font-semibold text-foreground" id="brands-heading">
          Brands
        </h2>

        <ul className="mt-4 flex flex-wrap gap-2">
          {BRANDS.map((brand) => (
            <li key={brand}>
              <Badge tone="success">{brand}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-7 flex flex-wrap gap-3">
        <Button onClick={onEditCategories} variant="secondary">
          Edit categories
        </Button>
        <Button onClick={onRequestBrand} variant="secondary">
          <PlusIcon className="size-4" />
          Request a brand
        </Button>
      </div>
    </Panel>
  );
};

export default CategoriesSection;
