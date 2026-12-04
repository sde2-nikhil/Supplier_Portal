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

export interface BrandRegistration extends Omit<
  BrandRegistrationInput,
  "categories"
> {
  id: string;
  categories: string[];
  status: "under_review";
  submittedAt: string;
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

export type BrandRequestStatus = "pending" | "approved" | "rejected";

export interface BrandRequest {
  id: string;
  brandName: string;
  relationship: BrandRelationship;
  categories?: string[];
  evidenceFileName: string;
  status: BrandRequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface SupplierBrandAccess {
  requests: BrandRequest[];
  demoApproved: boolean;
}

export type BrandAccessStore = Record<string, SupplierBrandAccess>;

export interface BrandRequestInput {
  brandName: string;
  relationship: BrandRelationship;
  categories: string;
  evidenceFileName: string;
}

export interface BrandAccessDeniedState {
  brandAccessDenied: true;
}
