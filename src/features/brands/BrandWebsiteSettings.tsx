import ImageField from "@/components/common/ImageField";
import PageHeader from "@/components/common/PageHeader";
import PageNotice from "@/components/common/PageNotice";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import Panel from "@/components/ui/Panel";
import TextAreaField from "@/components/ui/TextAreaField";
import TextField from "@/components/ui/TextField";
import { APP_ROUTES } from "@/constants/routes";
import { brandService } from "@/features/brands/brand.service";
import { INITIAL_FIELDS } from "@/features/brands/constants";
import type {
  BrandWebsiteFields,
  BrandWebsiteStatus,
} from "@/features/brands/types";
import { getProfileFields, validateFields } from "@/features/brands/utils";
import { useBrandAccess } from "@/hooks/useBrandAccess";
import { MB } from "@/utils/file.utils";
import { sanitizePayload, sanitizeWebUrl } from "@/utils/sanitize.utils";
import { useEffect, useState, type FC } from "react";
import { Link } from "react-router-dom";

const BrandWebsiteSettings: FC = () => {
  const { approvedBrandNames: brandNames } = useBrandAccess();

  const [brandName, setBrandName] = useState(brandNames[0] ?? "");
  const [fields, setFields] = useState<BrandWebsiteFields>(INITIAL_FIELDS);
  const [status, setStatus] = useState<BrandWebsiteStatus>("draft");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoFileName, setLogoFileName] = useState("");
  const [bannerFileName, setBannerFileName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const profile = brandService.getProfile(brandName);
    setFields(profile ? getProfileFields(profile) : INITIAL_FIELDS);
    setStatus(profile?.status ?? "draft");
    setLogoFile(null);
    setBannerFile(null);
    setLogoFileName(profile?.logoFileName ?? "");
    setBannerFileName(profile?.bannerFileName ?? "");
    setError("");
    setMessage("");
  }, [brandName]);

  const updateField = <K extends keyof BrandWebsiteFields>(
    key: K,
    value: BrandWebsiteFields[K],
  ) => {
    setFields((current) => ({ ...current, [key]: value }));
    setError("");
    setMessage("");
  };

  const updateSocialLink = (
    key: keyof BrandWebsiteFields["socialLinks"],
    value: string,
  ) => {
    setFields((current) => ({
      ...current,
      socialLinks: { ...current.socialLinks, [key]: value },
    }));
    setError("");
    setMessage("");
  };

  const saveProfile = async (nextStatus: BrandWebsiteStatus) => {
    if (busy) return;

    if (!brandName) {
      setError("No brand is available to configure.");
      return;
    }

    const validationError = validateFields(
      fields,
      nextStatus === "published",
      Boolean(logoFile || logoFileName),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const clean = sanitizePayload(fields);
      const persisted = brandService.saveProfile({
        brandName,
        ...clean,
        website: sanitizeWebUrl(clean.website) ?? "",
        socialLinks: {
          ...clean.socialLinks,
          linkedin: sanitizeWebUrl(clean.socialLinks.linkedin) ?? "",
          instagram: sanitizeWebUrl(clean.socialLinks.instagram) ?? "",
          facebook: sanitizeWebUrl(clean.socialLinks.facebook) ?? "",
          youtube: sanitizeWebUrl(clean.socialLinks.youtube) ?? "",
        },
        logoFileName: logoFile?.name ?? logoFileName,
        bannerFileName: bannerFile?.name ?? bannerFileName,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      });

      if (!persisted) {
        setError("The profile could not be saved. Please try again.");
        return;
      }

      setStatus(nextStatus);
      setLogoFileName(logoFile?.name ?? logoFileName);
      setBannerFileName(bannerFile?.name ?? bannerFileName);
      setMessage(
        nextStatus === "published" ? "Profile published." : "Draft saved.",
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The profile could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (brandNames.length === 0) {
    return (
      <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
        <title>Brand website setting · Supplier Portal</title>
        <PageHeader
          eyebrow="Brands"
          title="Brand website setting"
          description="Manage the public profile for each approved brand."
        />
        <Panel className="p-5 text-sm text-secondary-text sm:p-6">
          No approved brands yet. Register a brand in{" "}
          <Link
            to={APP_ROUTES.brandRegister}
            className="font-semibold text-foreground underline underline-offset-2"
          >
            Brand Register
          </Link>{" "}
          to set up its website profile.
        </Panel>
      </div>
    );
  }

  return (
    <div className={`mx-auto space-y-5 sm:space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Brand Website Settings · Supplier Portal</title>

      <PageHeader
        eyebrow="Brands"
        title="Brand Website Settings"
        description="Manage the public-facing profile for a brand."
      />

      {brandNames.length === 0 ? (
        <Panel className="p-5 text-sm text-secondary-text">
          No brands are available. Register a brand before configuring its
          profile.
        </Panel>
      ) : (
        <>
          <FilterSelect
            value={brandName}
            onChange={setBrandName}
            options={brandNames.map((name) => ({ value: name, label: name }))}
            label="Brand profile"
            isIcon={false}
            containerClassName="w-full sm:max-w-sm"
          />

          <Panel className="p-4 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-border pb-4 sm:mb-6 sm:pb-5">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground sm:text-lg">
                  Public brand profile
                </h2>
                <p className="mt-1 text-sm text-secondary-text">
                  Profile visibility:{" "}
                  {status === "published" ? "Published" : "Draft"}
                </p>
              </div>
              <Badge
                tone={status === "published" ? "success" : "info"}
                dot
                className="shrink-0"
              >
                {status === "published" ? "Published" : "Draft"}
              </Badge>
            </div>

            <form
              className="space-y-6 sm:space-y-8"
              onSubmit={(event) => {
                event.preventDefault();
                void saveProfile("draft");
              }}
              noValidate
            >
              {error && <Alert>{error}</Alert>}
              {message && <PageNotice tone="success">{message}</PageNotice>}

              <section className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <TextField
                  label="Tagline"
                  maxLength={120}
                  value={fields.tagline}
                  onChange={(event) =>
                    updateField("tagline", event.target.value)
                  }
                />
                <TextField
                  label="Website"
                  type="url"
                  placeholder="https://example.com"
                  value={fields.website}
                  onChange={(event) =>
                    updateField("website", event.target.value)
                  }
                />

                <TextField
                  label="Contact email"
                  type="email"
                  autoComplete="email"
                  maxLength={30}
                  value={fields.contactEmail}
                  onChange={(event) =>
                    updateField("contactEmail", event.target.value)
                  }
                />
                <TextField
                  label="Contact phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={10}
                  value={fields.contactPhone}
                  onChange={(event) =>
                    updateField("contactPhone", event.target.value)
                  }
                />
                <TextAreaField
                  label="Brand description"
                  maxLength={1500}
                  showCount
                  value={fields.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  containerClassName="sm:col-span-2"
                />
              </section>

              <section className="border-t border-border pt-6 sm:pt-8">
                <h3 className="mb-4 font-semibold text-foreground">
                  Brand images
                </h3>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <ImageField
                    label={"Brand logo"}
                    value={logoFile}
                    onChange={(file) => {
                      setLogoFile(file);
                      setError("");
                      setMessage("");
                    }}
                    currentName={logoFileName}
                    maxSize={2 * MB}
                    minWidth={200}
                    minHeight={200}
                    disabled={busy}
                  />

                  <ImageField
                    label="Brand banner"
                    value={bannerFile}
                    onChange={(file) => {
                      setBannerFile(file);
                      setError("");
                      setMessage("");
                    }}
                    currentName={bannerFileName}
                    maxSize={3 * MB}
                    minWidth={800}
                    minHeight={200}
                    disabled={busy}
                  />
                </div>
              </section>

              <section className="border-t border-border pt-6 sm:pt-8">
                <h3 className="mb-4 font-semibold text-foreground">
                  Social links
                </h3>

                <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                  <TextField
                    label="LinkedIn URL"
                    type="url"
                    placeholder="https://linkedin.com/company/..."
                    value={fields.socialLinks.linkedin}
                    onChange={(event) =>
                      updateSocialLink("linkedin", event.target.value)
                    }
                  />
                  <TextField
                    label="Instagram URL"
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={fields.socialLinks.instagram}
                    onChange={(event) =>
                      updateSocialLink("instagram", event.target.value)
                    }
                  />
                  <TextField
                    label="Facebook URL"
                    type="url"
                    placeholder="https://facebook.com/..."
                    value={fields.socialLinks.facebook}
                    onChange={(event) =>
                      updateSocialLink("facebook", event.target.value)
                    }
                  />
                  <TextField
                    label="YouTube URL"
                    type="url"
                    placeholder="https://youtube.com/..."
                    value={fields.socialLinks.youtube}
                    onChange={(event) =>
                      updateSocialLink("youtube", event.target.value)
                    }
                  />
                </div>
              </section>

              <section className="border-t border-border pt-6 sm:pt-8">
                <h3 className="mb-4 font-semibold text-foreground">
                  Search engine settings
                </h3>

                <div className="grid gap-4 sm:gap-5">
                  <TextField
                    label="SEO title"
                    maxLength={70}
                    value={fields.seoTitle}
                    onChange={(event) =>
                      updateField("seoTitle", event.target.value)
                    }
                  />
                  <TextAreaField
                    label="SEO description"
                    maxLength={160}
                    showCount
                    value={fields.seoDescription}
                    onChange={(event) =>
                      updateField("seoDescription", event.target.value)
                    }
                  />
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end sm:pt-6">
                <Button
                  type="submit"
                  variant="secondary"
                  loading={busy}
                  className="w-full sm:w-auto"
                >
                  Save draft
                </Button>
                <Button
                  type="button"
                  disabled={busy}
                  onClick={() => void saveProfile("published")}
                  className="w-full sm:w-auto"
                >
                  Publish profile
                </Button>
              </div>
            </form>
          </Panel>
        </>
      )}
    </div>
  );
};

export default BrandWebsiteSettings;
