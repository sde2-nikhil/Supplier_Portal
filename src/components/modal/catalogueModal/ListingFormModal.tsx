import {
  emptyValues,
  LISTING_CATEGORY_OPTIONS,
  LISTING_TYPE_OPTIONS,
} from "@/components/modal/catalogueModal/constants";
import type { ListingFormValues } from "@/components/modal/catalogueModal/types";
import {
  formValuesFor,
  parsePositiveInteger,
  parsePositiveNumber,
} from "@/components/modal/catalogueModal/utils";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import { ArrowRightIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import {
  MAX_FILE_SIZE,
  MAX_NAME_LENGTH,
  MAX_SKU_LENGTH,
} from "@/constants/file";
import { catalogueService } from "@/features/catalogue/catalogue.service";
import type {
  CatalogueItem,
  CatalogueListingInput,
} from "@/features/catalogue/types";
import { useId, useState, type FC, type SyntheticEvent } from "react";

interface ListingFormModalProps {
  item?: CatalogueItem;
  onClose: () => void;
  onSaved?: () => void;
}

const ListingFormModal: FC<ListingFormModalProps> = ({
  item,
  onClose,
  onSaved,
}) => {
  const formId = useId();
  const isEdit = Boolean(item);
  const [values, setValues] = useState(() =>
    item ? formValuesFor(item) : emptyValues,
  );
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [busyAction, setBusyAction] = useState<"draft" | "submit" | null>(null);
  const busy = busyAction !== null;

  const updateValue = <K extends keyof ListingFormValues>(
    key: K,
    value: ListingFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const validate = (): CatalogueListingInput | null => {
    const sku = values.sku.trim();
    const name = values.name.trim();
    const rawPrice = values.unitPrice.trim();
    const price = parsePositiveNumber(rawPrice);
    const moq = parsePositiveInteger(values.moq);
    const cleanLeadTime = values.leadTimeDays.trim();
    const leadTime = cleanLeadTime ? parsePositiveInteger(cleanLeadTime) : null;

    if (!sku || sku.length > MAX_SKU_LENGTH) {
      setError("Enter a supplier SKU of up to 60 characters.");
      return null;
    }

    if (!name || name.length > MAX_NAME_LENGTH) {
      setError("Enter an item or service name of up to 120 characters.");
      return null;
    }

    if (!price) {
      setError("Enter a valid unit price greater than zero.");
      return null;
    }

    if (!moq) {
      setError("Minimum order quantity must be a positive whole number.");
      return null;
    }

    if (cleanLeadTime && !leadTime) {
      setError("Lead time must be a positive whole number of days.");
      return null;
    }

    if (values.specifications.length > 2000) {
      setError("Specifications must be 2,000 characters or fewer.");
      return null;
    }

    if (fileError) {
      setError(fileError);
      return null;
    }

    return {
      listingType: values.listingType,
      sku,
      name,
      category: values.category,
      brand: values.brand.trim(),
      unitPrice: price,
      currency: "INR",
      moq,
      leadTimeDays: leadTime,
      specifications: values.specifications.trim(),
      documentName: values.document?.name ?? item?.documentName ?? "",
    };
  };

  const save = async (target: "draft" | "submit") => {
    if (busy) return;

    setError("");
    const input = validate();
    if (!input) return;

    setBusyAction(target);

    try {
      if (item) {
        await catalogueService.updateListing(
          item.id,
          input,
          target === "draft" ? "draft" : "under_review",
        );
      } else {
        await catalogueService.createListing(
          input,
          target === "draft" ? "draft" : "under_review",
        );
      }

      onSaved?.();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The listing could not be saved. Please try again.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    void save("submit");
  };

  const status = item?.status;
  const title = isEdit ? "Edit listing" : "Create catalogue listing";
  const submitLabel =
    status === "changes_requested"
      ? "Resubmit for review"
      : status === "approved"
        ? "Submit for review"
        : status === "under_review"
          ? "Update submission"
          : "Submit for review";

  const showSaveDraft =
    !isEdit || status === "draft" || status === "changes_requested";

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      ariaLabel={title}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title={title}
        eyebrow="Supplier workspace"
        size="lg"
        onClose={() => {
          if (!busy) onClose();
        }}
        footer={
          <ModalFooterActions
            alignment={"right"}
            actions={[
              ...(showSaveDraft
                ? [
                    {
                      id: "save-draft",
                      type: "button" as const,
                      variant: "secondary" as const,
                      label: "Save draft",
                      disabled: busy,
                      loading: busyAction === "draft",
                      onClick: () => void save("draft"),
                    },
                  ]
                : [
                    {
                      id: "cancel",
                      type: "button" as const,
                      variant: "secondary" as const,
                      label: "Cancel",
                      disabled: busy,
                      onClick: onClose,
                    },
                  ]),
              {
                id: "submit",
                type: "submit" as const,
                form: formId,
                label: submitLabel,
                icon: <ArrowRightIcon className="size-4" />,
                disabled: busy,
                loading: busyAction === "submit",
              },
            ]}
          />
        }
      >
        <ModalFormShell
          id={formId}
          onSubmit={handleSubmit}
          error={error}
          busy={busy}
          noValidate
        >
          <p className="text-sm text-secondary-text">
            Propose a new product or service for the ARB catalogue.
          </p>

          {status === "changes_requested" && (
            <div className="rounded-lg border border-caution-border bg-caution-surface p-4 text-sm text-caution-foreground">
              {/* Please provide a complete datasheet and confirm the output
              specification. */}
              {item?.reviewNote && <p className="mt-1">{item.reviewNote}</p>}
            </div>
          )}

          {status === "under_review" && (
            <p className="rounded-lg border border-info-border bg-info-surface p-4 text-sm text-info-foreground">
              This listing is under review. Submitting updates will keep it in
              the review queue.
            </p>
          )}

          <fieldset
            disabled={busy}
            className="grid min-w-0 grid-cols-1 gap-4 border-0 p-0 sm:grid-cols-2"
          >
            <div className="min-w-0">
              <label className="mb-1.5 block text-sm font-medium">
                Listing type
              </label>
              <FilterSelect
                value={values.listingType}
                onChange={(value) => updateValue("listingType", value)}
                options={LISTING_TYPE_OPTIONS}
                label="Listing type"
                isIcon={false}
                disabled={busy}
              />
            </div>

            <TextField
              label="Supplier SKU *"
              value={values.sku}
              maxLength={MAX_SKU_LENGTH}
              autoComplete="off"
              placeholder="Your unique part number"
              onChange={(event) => updateValue("sku", event.target.value)}
            />

            <TextField
              label="Item or service name *"
              value={values.name}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => updateValue("name", event.target.value)}
            />

            <div className="min-w-0">
              <label className="mb-1.5 block text-sm font-medium">
                Category
              </label>
              <FilterSelect
                value={values.category}
                onChange={(value) => updateValue("category", value)}
                options={LISTING_CATEGORY_OPTIONS}
                label="Listing category"
                isIcon={false}
                disabled={busy}
              />
            </div>

            <TextField
              label="Brand"
              value={values.brand}
              maxLength={80}
              onChange={(event) => updateValue("brand", event.target.value)}
            />

            <TextField
              label="Unit price (INR) *"
              type="text"
              inputMode="decimal"
              value={values.unitPrice}
              onChange={(event) => updateValue("unitPrice", event.target.value)}
            />

            <TextField
              label="Minimum order quantity *"
              type="text"
              inputMode="numeric"
              value={values.moq}
              onChange={(event) => updateValue("moq", event.target.value)}
            />

            <TextField
              label="Lead time in days"
              type="text"
              inputMode="numeric"
              value={values.leadTimeDays}
              onChange={(event) =>
                updateValue("leadTimeDays", event.target.value)
              }
            />

            <TextAreaField
              label="Specifications / scope of service"
              value={values.specifications}
              maxLength={2000}
              rows={4}
              placeholder="Describe key specifications or deliverables"
              onChange={(event) =>
                updateValue("specifications", event.target.value)
              }
              containerClassName="sm:col-span-2"
            />
          </fieldset>

          <FileUploadField
            label="Datasheet or supporting document"
            value={values.document}
            disabled={busy}
            onChange={(file) => {
              setFileError(
                file && file.size > MAX_FILE_SIZE
                  ? "Choose a file smaller than 10 MB."
                  : "",
              );
              updateValue(
                "document",
                file && file.size > MAX_FILE_SIZE ? null : file,
              );
            }}
          />

          {fileError && (
            <p role="alert" className="text-sm text-danger">
              {fileError}
            </p>
          )}
        </ModalFormShell>
      </ModalLayout>
    </Modal>
  );
};

export default ListingFormModal;
