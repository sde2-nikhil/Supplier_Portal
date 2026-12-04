import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { BRAND_RELATIONSHIP_OPTIONS } from "@/components/modal/businessSettingsModal/constants";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import { ShieldIcon } from "@/components/ui/icons";
import Panel from "@/components/ui/Panel";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { MAX_FILE_SIZE } from "@/constants/file";
import { brandService } from "@/features/brands/brand.service";
import BrandRegistrationSection from "@/features/brands/components/BrandRegistrationSection";
import { INITIAL_VALUES } from "@/features/brands/constants";
import type { BrandRegistrationInput } from "@/features/brands/types";
import { statusLabel, statusTone } from "@/features/brands/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { formatDate } from "@/utils/format.utils";
import { useState, type FC, type SyntheticEvent } from "react";

const BrandRegister: FC = () => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [document, setDocument] = useState<File | null>(null);
  const { supplierKey, registrations } = useBrandAccess();
  const [reviewError, setReviewError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [documentError, setDocumentError] = useState("");
  // Remounts the file input so the browser's own "chosen file" text resets too.
  const [fileInputKey, setFileInputKey] = useState(0);

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setDocument(null);
    setDocumentError("");
    setFileInputKey((key) => key + 1);
  };

  const updateField = <K extends keyof BrandRegistrationInput>(
    field: K,
    value: BrandRegistrationInput[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  };

  const handleDocumentChange = (file: File | null) => {
    setDocumentError("");

    if (file && file.size > MAX_FILE_SIZE) {
      setDocument(null);
      setDocumentError("Choose a document smaller than 10 MB.");
      return;
    }

    setDocument(file);
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (documentError) {
      setError(documentError);
      return;
    }

    if (submitting) return;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const registration = await brandService.createRegistration(supplierKey, {
        ...values,
        documentName: document?.name ?? "",
      });

      setSuccess(
        `${registration.brandName} was submitted for ARB review. Reference: ${registration.id}. Once approved, it appears with its categories in Business settings → Categories & brands.`,
      );
      resetForm();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The brand registration could not be submitted. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Demo only: simulates the ARB admin decision on a registration.
  const handleDemoReview = (id: string, decision: "approved" | "rejected") => {
    try {
      brandService.reviewRegistration(
        supplierKey,
        id,
        decision,
        decision === "rejected" ? "Rejected in demo review." : undefined,
      );
      setReviewError("");
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "Could not update the registration.",
      );
    }
  };

  return (
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Brand Register · Supplier Portal</title>

      <PageHeader
        eyebrow="Brands"
        title="Brand Register"
        description="Submit brand details and authorization evidence for review."
      />

      <PageNotice icon={ShieldIcon}>
        Register each brand with its product categories. After ARB approves it,
        the brand and its categories appear in Business settings → Categories &
        brands. In this prototype the document is not uploaded.
      </PageNotice>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {error && <Alert>{error}</Alert>}
        {success && <PageNotice tone="success">{success}</PageNotice>}

        <BrandRegistrationSection
          title="Brand details"
          description="Provide the brand owner and the products you are authorized to supply."
        >
          <TextField
            label="Brand name *"
            name="brandName"
            autoComplete="organization"
            maxLength={100}
            required
            value={values.brandName}
            onChange={(event) => updateField("brandName", event.target.value)}
          />

          <div className="w-full">
            <span
              aria-hidden="true"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Your relationship to the brand *
            </span>
            <FilterSelect
              label="Your relationship to the brand *"
              value={values.relationship}
              options={BRAND_RELATIONSHIP_OPTIONS}
              isIcon={false}
              onChange={(value) => updateField("relationship", value)}
            />
          </div>

          <TextField
            label="Brand owner / legal entity *"
            name="ownerName"
            maxLength={160}
            required
            value={values.ownerName}
            onChange={(event) => updateField("ownerName", event.target.value)}
          />

          <TextField
            label="Country *"
            name="country"
            autoComplete="country-name"
            maxLength={100}
            required
            value={values.country}
            onChange={(event) => updateField("country", event.target.value)}
          />

          <TextField
            label="Brand website"
            name="website"
            type="url"
            inputMode="url"
            placeholder="https://example.com"
            maxLength={2048}
            value={values.website}
            onChange={(event) => updateField("website", event.target.value)}
          />

          <TextField
            label="Trademark / authorization reference"
            name="trademarkReference"
            maxLength={80}
            value={values.trademarkReference}
            onChange={(event) =>
              updateField("trademarkReference", event.target.value)
            }
          />

          <TextField
            label="Product categories *"
            name="categories"
            placeholder="Battery systems, chargers"
            hint="Separate categories with commas."
            maxLength={500}
            required
            value={values.categories}
            onChange={(event) => updateField("categories", event.target.value)}
          />

          <TextAreaField
            label="Additional details"
            name="description"
            maxLength={1000}
            showCount
            containerClassName="md:col-span-2"
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
          />
        </BrandRegistrationSection>

        <BrandRegistrationSection
          title="Authorization evidence"
          description="Attach a document that supports your right to represent or distribute this brand."
        >
          <div className="md:col-span-2">
            <FileUploadField
              key={fileInputKey}
              label="Proof of brand authorization *"
              value={document}
              onChange={handleDocumentChange}
              disabled={submitting}
            />
            {documentError && (
              <p role="alert" className="mt-2 text-xs text-danger">
                {documentError}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <Checkbox
              checked={values.confirmsAuthorization}
              onChange={(event) =>
                updateField("confirmsAuthorization", event.target.checked)
              }
              label="I confirm that the information is accurate and that my business is authorized to register or distribute this brand."
            />
          </div>
        </BrandRegistrationSection>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            disabled={submitting}
            onClick={() => {
              resetForm();
              setError("");
              setSuccess("");
            }}
          >
            Clear form
          </Button>
          <Button
            type="submit"
            className="w-full sm:w-auto"
            loading={submitting}
          >
            Submit for review
          </Button>
        </div>
      </form>

      <Panel>
        <div className="border-b border-border p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">
            Submitted registrations
          </h2>
          <p className="mt-1 text-sm text-secondary-text">
            Track the review status of your brands.
          </p>
          {reviewError && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {reviewError}
            </p>
          )}
        </div>

        {registrations.length === 0 ? (
          <p className="p-5 text-sm text-secondary-text sm:p-6">
            No brand registrations submitted yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {registrations.map((registration) => (
              <li
                key={registration.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">
                    {registration.brandName}
                  </p>
                  <p className="mt-1 text-sm wrap-break-word text-secondary-text">
                    {registration.id} · {registration.relationship} ·{" "}
                    {formatDate(registration.submittedAt)}
                  </p>
                  <p className="mt-1 text-sm wrap-break-word text-secondary-text">
                    Categories: {registration.categories.join(", ")}
                  </p>
                  {registration.reviewNote && (
                    <p className="mt-1 text-sm wrap-break-word text-secondary-text">
                      ARB note: {registration.reviewNote}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                  <Badge tone={statusTone(registration.status)}>
                    {statusLabel(registration.status)}
                  </Badge>
                  {registration.status === "under_review" && (
                    <div className="flex gap-2">
                      <Button
                        size="md"
                        variant="ghost"
                        onClick={() =>
                          handleDemoReview(registration.id, "approved")
                        }
                      >
                        Demo: Approve
                      </Button>
                      <Button
                        size="md"
                        variant="ghost"
                        onClick={() =>
                          handleDemoReview(registration.id, "rejected")
                        }
                      >
                        Demo: Reject
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
};

export default BrandRegister;
