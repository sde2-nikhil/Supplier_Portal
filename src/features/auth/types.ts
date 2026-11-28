export type AuthPurpose = "login" | "signup";

export interface VerifyOtpPayload {
  mobile: string;
  otp: string;
  purpose: AuthPurpose;
}

export interface SendOtpPayload {
  mobile: string;
  purpose: AuthPurpose;
}

export interface VerifyOtpLocationState {
  mobile: string;
  purpose: AuthPurpose;
  redirect: string;
}

export interface AuthSession {
  user: { name: string; mobile: string; roleLabel: string };
  supplier: { name: string; country: string; verified: boolean };
  buyingCompany: string;
  expiresAt: number;
}

export interface SupplierAccount {
  id: string;
  name: string;
  country: string;
  verified: boolean;
}
