export type BrandRelationship =
  "Manufacturer" | "Authorized distributor" | "Reseller";

export interface BrandRegistrationInput {
  brandName: string;
  ownerName: string;
  relationship: BrandRelationship;
  country: string;
  website: string;
  trademarkReference: string;
  categories: string;
  description: string;
  documentName: string;
  confirmsAuthorization: boolean;
}

export type BrandRegistrationStatus =
  "under_review" | "approved" | "changes_requested" | "rejected";

export type BrandReviewDecision = Exclude<
  BrandRegistrationStatus,
  "under_review"
>;

export interface BrandRegistration extends Omit<
  BrandRegistrationInput,
  "categories"
> {
  id: string;
  categories: string[];
  status: BrandRegistrationStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export type ReportStatus =
  "all" | "under_review" | "approved" | "changes_requested" | "rejected";

export type BrandWebsiteStatus = "draft" | "published";

export interface BrandWebsiteProfile {
  brandName: string;
  tagline: string;
  description: string;
  website: string;
  contactEmail: string;
  contactPhone: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    facebook: string;
    youtube: string;
  };
  seoTitle: string;
  seoDescription: string;
  logoFileName: string;
  bannerFileName: string;
  status: BrandWebsiteStatus;
  updatedAt: string;
}

export type BrandWebsiteFields = Omit<
  BrandWebsiteProfile,
  "brandName" | "logoFileName" | "bannerFileName" | "status" | "updatedAt"
>;

export type BrandAccessStatus = "pending" | "approved" | "rejected";

export interface BrandAccessRequest {
  id: string;
  status: BrandAccessStatus;
  requestedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface SupplierBrandState {
  accessRequest: BrandAccessRequest | null;
  demoApproved: boolean;
  registrations: BrandRegistration[];
}

export type BrandStore = Record<string, SupplierBrandState>;

export interface BrandAccessDeniedState {
  brandAccessDenied: true;
}
