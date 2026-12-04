import { brandService } from "@/features/brands/brand.service";
import type {
  BrandWebsiteFields,
  BrandWebsiteProfile,
} from "@/features/brands/types";
import { BRANDS } from "@/features/business-settings/constants";

export const normalize = (value: string) => value.trim().toLocaleLowerCase();

export const statusLabel = (status: string) =>
  status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const statusTone = (
  status: string,
): "success" | "warning" | "danger" | "info" => {
  if (status === "approved") return "success";
  if (status === "rejected" || status === "changes_requested") return "danger";
  if (status === "under_review") return "warning";
  return "info";
};

export const csvCell = (value: unknown) => {
  let text = String(value ?? "");
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export const downloadCsv = (rows: readonly (readonly unknown[])[]) => {
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "brand-report.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const getBrandNames = () => {
  const names = [
    ...BRANDS,
    ...brandService
      .getRegistrations()
      .map((registration) => registration.brandName),
  ];
  const unique = new Map<string, string>();

  names.forEach((name) => {
    const cleanName = name.trim();
    if (cleanName && !unique.has(cleanName.toLocaleLowerCase())) {
      unique.set(cleanName.toLocaleLowerCase(), cleanName);
    }
  });

  return [...unique.values()].sort((a, b) => a.localeCompare(b));
};

export const getProfileFields = (
  profile: BrandWebsiteProfile,
): BrandWebsiteFields => ({
  tagline: profile.tagline,
  description: profile.description,
  website: profile.website,
  contactEmail: profile.contactEmail,
  contactPhone: profile.contactPhone,
  socialLinks: { ...profile.socialLinks },
  seoTitle: profile.seoTitle,
  seoDescription: profile.seoDescription,
});

export const validateUrl = (value: string, label: string): string => {
  if (!value.trim()) return "";

  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:"
      ? ""
      : `${label} must use http:// or https://.`;
  } catch {
    return `Enter a valid ${label.toLowerCase()} URL.`;
  }
};

export const validateFields = (
  fields: BrandWebsiteFields,
  publish: boolean,
  hasLogo: boolean,
): string => {
  if (fields.tagline.trim().length > 120)
    return "Tagline must be 120 characters or fewer.";
  if (fields.description.trim().length > 1500)
    return "Description must be 1,500 characters or fewer.";
  if (fields.contactPhone.trim().length > 30)
    return "Contact phone must be 30 characters or fewer.";
  if (fields.seoTitle.trim().length > 70)
    return "SEO title must be 70 characters or fewer.";
  if (fields.seoDescription.trim().length > 160)
    return "SEO description must be 160 characters or fewer.";

  const urlError =
    validateUrl(fields.website, "Website") ||
    validateUrl(fields.socialLinks.linkedin, "LinkedIn") ||
    validateUrl(fields.socialLinks.instagram, "Instagram") ||
    validateUrl(fields.socialLinks.facebook, "Facebook") ||
    validateUrl(fields.socialLinks.youtube, "YouTube");

  if (urlError) return urlError;

  if (
    fields.contactEmail.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.contactEmail.trim())
  ) {
    return "Enter a valid contact email address.";
  }

  if (publish) {
    if (!fields.description.trim())
      return "Add a brand description before publishing.";
    if (!fields.website.trim()) return "Add a website URL before publishing.";
    if (!fields.contactEmail.trim())
      return "Add a contact email before publishing.";
    if (!hasLogo) return "Add a logo before publishing the profile.";
  }

  return "";
};
