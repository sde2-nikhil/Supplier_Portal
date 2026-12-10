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
  brandPortal: "brand-portal",
  helpRecent: "help-recent",
  helpFeedback: "help-feedback",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const keyPart = (value: string) =>
  encodeURIComponent(value.trim().replace(/\s+/g, " ").toLocaleLowerCase());

export const IMAGE_STORAGE_KEYS = {
  userAvatar: (mobile: string) => `image:user:${keyPart(mobile)}`,
  businessLogo: (mobile: string, business: { name: string; country: string }) =>
    `image:business:${keyPart(mobile)}:${keyPart(business.name)}:${keyPart(business.country)}`,
} as const;

export const userProfileKey = (mobile: string) => `profile:${keyPart(mobile)}`;

export const helpRecentKey = (mobile: string) =>
  `${STORAGE_PREFIX}${STORAGE_KEYS.helpRecent}:${keyPart(mobile)}`;

export const helpFeedbackKey = (mobile: string) =>
  `${STORAGE_PREFIX}${STORAGE_KEYS.helpFeedback}:${keyPart(mobile)}`;
