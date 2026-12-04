export const STORAGE_PREFIX = "arb:" as const;

export const STORAGE_KEYS = {
  theme: "theme",
  session: "session",
  pendingOtp: "pending-otp",
  otpCooldown: "otp-cooldown",
  chunkReload: "chunk-reload",
  notificationReads: "notification-reads",
  sp_language: "supplier-portal.language",
  brandWebsiteProfiles: "brand-website-profiles",
  brandAccess: "brand-access",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
