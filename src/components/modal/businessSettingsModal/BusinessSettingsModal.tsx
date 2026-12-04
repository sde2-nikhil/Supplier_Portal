import PageNotice from "@/components/common/PageNotice";
import {
  BRAND_RELATIONSHIP_OPTIONS,
  CURRENCY_OPTIONS,
  MEMBER_STATUS_OPTIONS,
  ROLE_OPTIONS,
  TITLES,
} from "@/components/modal/businessSettingsModal/constants";
import type {
  BusinessSettingsModalProps,
  FormValues,
} from "@/components/modal/businessSettingsModal/types";
import { getInitialValues } from "@/components/modal/businessSettingsModal/utils";
import { BUS_GRID, HELP, LABEL, STACK } from "@/components/modal/constants";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalFormShell from "@/components/modal/ModalFormShell";
import ModalLayout from "@/components/modal/ModalLayout";
import Checkbox from "@/components/ui/Checkbox";
import FileUploadField from "@/components/ui/FileUploadField";
import FilterSelect from "@/components/ui/FilterSelect";
import { ShieldIcon } from "@/components/ui/icons";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { MAX_FILE_SIZE } from "@/constants/file";
import { brandService } from "@/features/brands/brand.service";
import { useId, useState, type FC, type SyntheticEvent } from "react";

const BusinessSettingsModal: FC<BusinessSettingsModalProps> = ({
  mode,
  onClose,
}) => {
  const formId = useId();
  const [values, setValues] = useState(() => getInitialValues(mode));
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentError, setAttachmentError] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const setField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const title = TITLES[mode.type];
  const submitLabel = (() => {
    switch (mode.type) {
      case "profile":
        return "Request review";
      case "address":
        return "Submit address request";
      case "bank":
        return "Request bank change";
      case "invite":
        return "Create demo invitation";
      case "manage":
        return "Save membership";
      case "categories":
        return "Save categories";
      case "brand":
        return "Request brand approval";
    }
  })();

  const handleAttachmentChange = (file: File | null) => {
    setAttachmentError("");

    if (file && file.size > MAX_FILE_SIZE) {
      setAttachment(null);
      setAttachmentError("Choose a file smaller than 10 MB.");
      return;
    }

    setAttachment(file);
  };

  const validate = (): string => {
    const requiredText = (value: string, label: string, max: number) => {
      const clean = value.trim();
      if (!clean) return `${label} is required.`;
      if (clean.length > max)
        return `${label} must be ${max} characters or fewer.`;
      return "";
    };

    switch (mode.type) {
      case "profile":
        return (
          requiredText(values.legalName, "Proposed legal name", 160) ||
          requiredText(values.reason, "Reason for change", 1000) ||
          attachmentError
        );

      case "address":
        return (
          requiredText(values.addressLabel, "Address label", 100) ||
          requiredText(values.address, "Address", 300) ||
          requiredText(values.city, "City", 100) ||
          requiredText(values.postalCode, "Postal code", 20) ||
          requiredText(values.country, "Country", 100)
        );

      case "bank":
        if (!values.acknowledged) {
          return "Confirm that ARB finance must independently verify this change.";
        }
        if (!/^DEMO-\d{4}$/.test(values.accountReference.trim())) {
          return "Use the sample account reference format DEMO-0000. Do not enter a real account number.";
        }
        return (
          requiredText(values.beneficiaryName, "Beneficiary name", 160) ||
          requiredText(values.bankName, "Bank name", 120) ||
          requiredText(
            values.routingReference,
            "IFSC / routing reference",
            40,
          ) ||
          requiredText(values.reason, "Reason for change", 1000)
        );

      case "invite":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
          return "Enter a valid email address.";
        }
        return (
          requiredText(values.memberName, "Name", 100) ||
          (values.email.trim().length > 254
            ? "Email address must be 254 characters or fewer."
            : "")
        );

      case "manage":
        return "";

      case "categories": {
        const categories = values.categories
          .split(",")
          .map((category) => category.trim())
          .filter(Boolean);
        const unique = new Set(
          categories.map((category) => category.toLocaleLowerCase()),
        );

        if (categories.length === 0) return "Enter at least one category.";
        if (categories.length > 50) return "Enter no more than 50 categories.";
        if (categories.some((category) => category.length > 80)) {
          return "Each category must be 80 characters or fewer.";
        }
        if (unique.size !== categories.length) {
          return "Remove duplicate categories.";
        }
        return "";
      }

      case "brand":
        return (
          requiredText(values.brandName, "Proposed brand name", 100) ||
          requiredText(values.brandCategories, "Brand categories", 2000) ||
          attachmentError ||
          (!attachment ? "Attach brand authorization evidence." : "")
        );
    }
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitted) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (mode.type === "brand") {
      try {
        brandService.submitRequest(mode.supplierKey, {
          brandName: values.brandName,
          relationship: values.relationship,
          categories: values.brandCategories,
          evidenceFileName: attachment?.name ?? "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not submit the request.",
        );
        return;
      }
    }

    setError("");
    setSubmitted(true);
  };

  const member = mode.type === "manage" ? mode.member : undefined;
  const address = mode.type === "address" ? mode.address : undefined;

  return (
    <Modal open onClose={onClose} ariaLabel={title}>
      <ModalLayout
        title={title}
        eyebrow="Supplier workspace"
        size="lg"
        onClose={onClose}
        footer={
          submitted ? (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "close",
                  type: "button",
                  variant: "secondary",
                  label: "Close",
                  onClick: onClose,
                },
              ]}
            />
          ) : (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "cancel",
                  type: "button",
                  variant: "secondary",
                  label: "Cancel",
                  onClick: onClose,
                },
                {
                  id: "submit",
                  type: "submit",
                  form: formId,
                  label: submitLabel,
                },
              ]}
            />
          )
        }
      >
        {submitted ? (
          <div
            role="status"
            className="rounded-lg border border-info-border bg-info-surface p-4 text-sm text-info-foreground"
          >
            {mode.type === "brand"
              ? "Brand request submitted for ARB review. Brand tools will appear in the sidebar once it is approved. Demo only: the evidence file was not uploaded."
              : "Demo only: the form was validated, but nothing was saved, emailed, uploaded, or sent to ARB."}
          </div>
        ) : (
          <ModalFormShell
            id={formId}
            onSubmit={handleSubmit}
            error={error}
            noValidate
            className="space-y-0"
          >
            <div className={STACK}>
              {mode.type === "profile" && (
                <>
                  <PageNotice icon={ShieldIcon}>
                    Legal business changes require review before updating the
                    approved profile.
                  </PageNotice>
                  <TextField
                    label="Proposed legal name *"
                    value={values.legalName}
                    maxLength={160}
                    onChange={(event) =>
                      setField("legalName", event.target.value)
                    }
                  />
                  <TextAreaField
                    label="Reason for change *"
                    value={values.reason}
                    maxLength={1000}
                    rows={4}
                    onChange={(event) => setField("reason", event.target.value)}
                  />
                  <FileUploadField
                    label="Supporting registration document"
                    value={attachment}
                    onChange={handleAttachmentChange}
                  />
                  {attachmentError && (
                    <p role="alert" className="-mt-1 text-sm text-danger">
                      {attachmentError}
                    </p>
                  )}
                </>
              )}

              {mode.type === "address" && (
                <>
                  {mode.action === "add" && (
                    <p className="text-sm text-secondary-text">
                      Add a sample address for review. Changes are not saved in
                      this demo.
                    </p>
                  )}

                  <TextField
                    label="Address label *"
                    value={values.addressLabel}
                    maxLength={100}
                    onChange={(event) =>
                      setField("addressLabel", event.target.value)
                    }
                  />
                  <TextAreaField
                    label="Address *"
                    value={values.address}
                    maxLength={300}
                    rows={3}
                    placeholder="Sample address only"
                    onChange={(event) =>
                      setField("address", event.target.value)
                    }
                  />
                  <div className={BUS_GRID}>
                    <TextField
                      label="City *"
                      value={values.city}
                      maxLength={100}
                      onChange={(event) => setField("city", event.target.value)}
                    />
                    <TextField
                      label="Postal code *"
                      value={values.postalCode}
                      maxLength={20}
                      onChange={(event) =>
                        setField("postalCode", event.target.value)
                      }
                    />
                  </div>
                  <TextField
                    label="Country *"
                    value={values.country}
                    maxLength={100}
                    onChange={(event) =>
                      setField("country", event.target.value)
                    }
                  />
                  {address && (
                    <p className="text-xs text-secondary-text">
                      Requesting an edit to: {address.label}
                    </p>
                  )}
                </>
              )}

              {mode.type === "bank" && (
                <>
                  <PageNotice icon={ShieldIcon}>
                    Use sample details only. Real bank verification is not
                    connected. Do not enter a real account number.
                  </PageNotice>
                  <TextField
                    label="Beneficiary name *"
                    value={values.beneficiaryName}
                    maxLength={160}
                    onChange={(event) =>
                      setField("beneficiaryName", event.target.value)
                    }
                  />

                  <div className={BUS_GRID}>
                    <TextField
                      label="Bank name *"
                      value={values.bankName}
                      maxLength={120}
                      onChange={(event) =>
                        setField("bankName", event.target.value)
                      }
                    />
                    <TextField
                      label="Sample account reference *"
                      value={values.accountReference}
                      maxLength={9}
                      placeholder="DEMO-0000"
                      onChange={(event) =>
                        setField("accountReference", event.target.value)
                      }
                    />
                    <TextField
                      label="IFSC / routing reference *"
                      value={values.routingReference}
                      maxLength={40}
                      placeholder="Sample code"
                      onChange={(event) =>
                        setField("routingReference", event.target.value)
                      }
                    />
                    <div>
                      <label className={LABEL}>Currency</label>
                      <FilterSelect
                        value={values.currency}
                        onChange={(value) => setField("currency", value)}
                        options={CURRENCY_OPTIONS}
                        label="Currency"
                        isIcon={false}
                      />
                    </div>
                  </div>
                  <TextAreaField
                    label="Reason for change *"
                    value={values.reason}
                    maxLength={1000}
                    rows={4}
                    onChange={(event) => setField("reason", event.target.value)}
                  />

                  <Checkbox
                    label={
                      "I understand ARB finance must independently verify this change."
                    }
                    checked={values.acknowledged}
                    onChange={(event) =>
                      setField("acknowledged", event.target.checked)
                    }
                  />
                </>
              )}

              {mode.type === "invite" && (
                <>
                  <p className="text-sm text-secondary-text">
                    Create a sample team invitation. No email will be sent.
                  </p>
                  <TextField
                    label="Name *"
                    value={values.memberName}
                    maxLength={100}
                    onChange={(event) =>
                      setField("memberName", event.target.value)
                    }
                  />
                  <TextField
                    label="Email *"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    maxLength={254}
                    placeholder="colleague@example.com"
                    onChange={(event) => setField("email", event.target.value)}
                  />
                  <div>
                    <label className={LABEL}>Supplier role</label>
                    <FilterSelect
                      value={values.role}
                      onChange={(value) => setField("role", value)}
                      options={ROLE_OPTIONS}
                      label="Supplier role"
                      isIcon={false}
                    />
                  </div>
                  <p className={HELP}>
                    This access applies only to your supplier account.
                  </p>
                </>
              )}

              {mode.type === "manage" && member && (
                <>
                  <p className="text-sm text-secondary-text">
                    Update permissions for this sample supplier membership.
                  </p>
                  <p className="wrap-break-word font-semibold text-foreground">
                    {member.name} · {member.email}
                  </p>

                  <div>
                    <label className={LABEL}>Supplier role</label>
                    <FilterSelect
                      value={values.role}
                      onChange={(value) => setField("role", value)}
                      options={ROLE_OPTIONS}
                      label="Supplier role"
                      isIcon={false}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>Membership status</label>
                    <FilterSelect
                      value={values.memberStatus}
                      onChange={(value) => setField("memberStatus", value)}
                      options={MEMBER_STATUS_OPTIONS}
                      label="Membership status"
                      isIcon={false}
                    />
                  </div>
                  <p className={HELP}>
                    This access applies only to your supplier account.
                  </p>
                </>
              )}

              {mode.type === "categories" && (
                <>
                  <TextAreaField
                    label="Supplier categories *"
                    value={values.categories}
                    maxLength={4000}
                    rows={4}
                    onChange={(event) =>
                      setField("categories", event.target.value)
                    }
                  />
                  <p className={HELP}>
                    Separate categories with commas. Duplicate entries are not
                    allowed.
                  </p>
                </>
              )}

              {mode.type === "brand" && (
                <>
                  <TextField
                    label="Proposed brand name *"
                    value={values.brandName}
                    maxLength={100}
                    onChange={(event) =>
                      setField("brandName", event.target.value)
                    }
                  />
                  <div>
                    <label className={LABEL}>Relationship to brand</label>
                    <FilterSelect
                      value={values.relationship}
                      onChange={(value) => setField("relationship", value)}
                      options={BRAND_RELATIONSHIP_OPTIONS}
                      label="Relationship to brand"
                      isIcon={false}
                    />
                  </div>
                  <TextAreaField
                    label="Brand categories *"
                    value={values.brandCategories}
                    maxLength={2000}
                    rows={3}
                    placeholder="Battery systems, Chargers"
                    onChange={(event) =>
                      setField("brandCategories", event.target.value)
                    }
                  />
                  <p className={HELP}>
                    Categories you supply under this brand. Separate them with
                    commas.
                  </p>
                  <FileUploadField
                    label="Brand authorization evidence *"
                    value={attachment}
                    onChange={handleAttachmentChange}
                  />
                  {attachmentError && (
                    <p role="alert" className="-mt-1 text-sm text-danger">
                      {attachmentError}
                    </p>
                  )}
                </>
              )}
            </div>
          </ModalFormShell>
        )}
      </ModalLayout>
    </Modal>
  );
};

export default BusinessSettingsModal;
