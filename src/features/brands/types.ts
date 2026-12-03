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
