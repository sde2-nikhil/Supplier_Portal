import type { AuthSession } from "@/features/auth/types";
import { NOT_PROVIDED } from "@/features/business-settings/constants";
import {
  ADDRESS_USAGE_LABELS,
  BUSINESS_LIMITS,
  INVITE_STATUS_META,
  OPEN_STATUSES,
  PROGRESS_STEPS,
  REQUEST_ACTION_KEYS,
  REQUEST_STATUS_META,
  SAMPLE_ACCOUNT_PATTERN,
} from "@/features/business-settings/requestConstants";
import type {
  AddressRequestValues,
  BankAccount,
  BankRequestValues,
  BusinessAddress,
  BusinessAvailability,
  BusinessProfile,
  BusinessRequest,
  BusinessRequestActionKey,
  BusinessRequestFilter,
  BusinessRequestKind,
  BusinessRequestPermissions,
  BusinessWorkspace,
  InviteRequestValues,
  MemberAccessValues,
  ProfileDetails,
  ProfileRequestValues,
  RespondRequestValues,
  SettingsContext,
  TeamMember,
} from "@/features/business-settings/types";
import { normalized } from "@/features/business-settings/utils";
import type { FieldErrors } from "@/features/purchase-order/types";
import { COUNTRIES } from "@/utils/countries.utils";
import { CURRENCIES } from "@/utils/currency.utils";
import { formatDate } from "@/utils/format.utils";
import { getSupportCreatePath } from "@/utils/routes";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PERSON_NAME = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]*$/u;
const REGISTRATION_ID = /^[A-Za-z0-9][A-Za-z0-9 ./-]*$/;
const POSTAL_CODE = /^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/;
const ROUTING = /^[A-Za-z0-9]{4,20}$/;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const COUNTRY_NAMES = new Set(COUNTRIES.map((c) => normalized(c.name)));

const clean = (value: string) => value.trim().replace(/\s+/g, " ");

const textError = (
  value: string,
  label: string,
  max: number,
  min = 1,
): string | undefined => {
  const text = clean(value);
  if (!text) return `Enter ${label}.`;
  if (text.length < min) return `Use at least ${min} characters.`;
  if (text.length > max) return `Use ${max} characters or fewer.`;
  return undefined;
};

const reasonError = (value: string) =>
  textError(
    value,
    "a reason",
    BUSINESS_LIMITS.maxReason,
    BUSINESS_LIMITS.minReason,
  );

const compact = <T extends object>(errors: FieldErrors<T>): FieldErrors<T> =>
  Object.fromEntries(
    Object.entries(errors).filter(([, value]) => Boolean(value)),
  ) as FieldErrors<T>;

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

export const buildSettingsContext = (
  session: AuthSession,
  savedBusiness: BusinessProfile | undefined,
  overlay: Partial<ProfileDetails>,
): SettingsContext => ({
  companyName: session.supplier.name.trim() || "Your business",
  country: session.supplier.country.trim() || NOT_PROVIDED,
  contactName: session.user.name.trim() || NOT_PROVIDED,
  roleLabel: session.user.roleLabel.trim() || "Supplier administrator",
  isVerified: session.supplier.verified,
  details: {
    registrationIdentifier:
      overlay.registrationIdentifier ??
      savedBusiness?.registrationIdentifier ??
      "",
    capability: overlay.capability ?? savedBusiness?.capability ?? "",
    contactName:
      overlay.contactName ||
      savedBusiness?.contactName ||
      session.user.name.trim(),
    contactEmail: overlay.contactEmail ?? savedBusiness?.contactEmail ?? "",
    currency: overlay.currency ?? savedBusiness?.currency ?? "INR",
  },
});

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export const validateProfileRequest = (
  values: ProfileRequestValues,
  current: ProfileDetails & { legalName: string },
): FieldErrors<ProfileRequestValues> => {
  const errors: FieldErrors<ProfileRequestValues> = {};
  const legalName = clean(values.legalName);
  const registrationIdentifier = clean(values.registrationIdentifier);
  const contactName = clean(values.contactName);
  const contactEmail = clean(values.contactEmail);

  errors.legalName = textError(
    values.legalName,
    "the legal business name",
    160,
    2,
  );
  if (!errors.legalName && !HAS_LETTER_OR_DIGIT.test(legalName))
    errors.legalName = "Business name must contain letters or numbers.";

  if (registrationIdentifier) {
    if (registrationIdentifier.length > 80)
      errors.registrationIdentifier = "Use 80 characters or fewer.";
    else if (!REGISTRATION_ID.test(registrationIdentifier))
      errors.registrationIdentifier =
        "Use letters, numbers, spaces, dots, dashes or slashes only.";
  }

  if (clean(values.capability).length > 240)
    errors.capability = "Use 240 characters or fewer.";

  errors.contactName = textError(values.contactName, "the contact's name", 100);
  if (!errors.contactName && !PERSON_NAME.test(contactName))
    errors.contactName = "Use letters, spaces, apostrophes or hyphens only.";

  if (!contactEmail) errors.contactEmail = "Enter a contact email.";
  else if (contactEmail.length > 254 || !EMAIL_PATTERN.test(contactEmail))
    errors.contactEmail = "Enter a valid email, like name@company.com.";

  if (!CURRENCIES.some((currency) => currency.value === values.currency))
    errors.currency = "Choose a supported currency.";

  errors.reason = reasonError(values.reason);

  const changed = getProfileChanges(current, values).some((row) => row.changed);
  if (!changed && !errors.legalName)
    errors.legalName =
      "Nothing has changed yet. Edit at least one detail to request an update.";

  const nameChanged = normalized(legalName) !== normalized(current.legalName);
  if (nameChanged && values.documents.length === 0)
    errors.documents =
      "A legal name change needs a registration certificate or similar proof.";

  return compact(errors);
};

export const validateAddressRequest = (
  values: AddressRequestValues,
  addresses: readonly BusinessAddress[],
  editing: BusinessAddress | null,
): FieldErrors<AddressRequestValues> => {
  const errors: FieldErrors<AddressRequestValues> = {};
  errors.label = textError(
    values.label,
    "a short name",
    BUSINESS_LIMITS.maxLabel,
  );
  errors.address = textError(
    values.address,
    "the street address",
    BUSINESS_LIMITS.maxAddress,
    5,
  );
  errors.city = textError(values.city, "the city", BUSINESS_LIMITS.maxCity, 2);

  const postal = clean(values.postalCode);
  if (!postal) errors.postalCode = "Enter the postal code.";
  else if (!POSTAL_CODE.test(postal))
    errors.postalCode = "Use 3–12 letters, numbers, spaces or dashes.";

  if (!clean(values.country)) errors.country = "Select a country.";
  else if (!COUNTRY_NAMES.has(normalized(values.country)))
    errors.country = "Select a country from the list.";

  errors.reason = reasonError(values.reason);

  const others = addresses.filter((address) => address.id !== editing?.id);

  if (
    values.usage === "registered" &&
    others.some((address) => address.usage === "registered")
  )
    errors.usage =
      "You already have a registered office. Request an edit to it instead of adding a second one.";

  if (
    !errors.address &&
    others.some(
      (address) =>
        normalized(address.address) === normalized(values.address) &&
        normalized(address.city) === normalized(values.city) &&
        normalized(address.postalCode) === normalized(values.postalCode),
    )
  )
    errors.address = "This address is already on your profile.";

  if (editing) {
    const same =
      normalized(editing.label) === normalized(values.label) &&
      editing.usage === values.usage &&
      normalized(editing.address) === normalized(values.address) &&
      normalized(editing.city) === normalized(values.city) &&
      normalized(editing.postalCode) === normalized(values.postalCode) &&
      normalized(editing.country) === normalized(values.country);
    if (same && !errors.address)
      errors.address = "Nothing has changed yet. Edit the address to continue.";
  }

  return compact(errors);
};

export const validateBankRequest = (
  values: BankRequestValues,
  accounts: readonly BankAccount[],
  replacing: BankAccount | null,
  openRequests: readonly BusinessRequest[] = [],
): FieldErrors<BankRequestValues> => {
  const errors: FieldErrors<BankRequestValues> = {};
  errors.beneficiaryName = textError(
    values.beneficiaryName,
    "the beneficiary name",
    BUSINESS_LIMITS.maxBeneficiary,
    2,
  );
  errors.bankName = textError(
    values.bankName,
    "the bank name",
    BUSINESS_LIMITS.maxBankName,
    2,
  );

  const reference = values.accountReference.trim().toUpperCase();
  if (!reference)
    errors.accountReference = "Enter the sample account reference.";
  else if (!SAMPLE_ACCOUNT_PATTERN.test(reference))
    errors.accountReference =
      "Use the sample format DEMO-0000. Never enter a real account number here.";

  if (!errors.accountReference) {
    if (values.confirmAccountReference.trim().toUpperCase() !== reference)
      errors.confirmAccountReference =
        "The two account references don't match.";
  }

  const routing = values.routingReference.trim().toUpperCase();
  if (!routing) errors.routingReference = "Enter the IFSC / routing reference.";
  else if (!ROUTING.test(routing))
    errors.routingReference = "Use 4–20 letters or numbers, no spaces.";

  if (!errors.accountReference && !errors.routingReference) {
    const sameAccount = (last4: string, routingReference: string) =>
      last4 === reference.slice(-4) &&
      routingReference.toUpperCase() === routing;

    const existing = accounts.find(
      (account) =>
        account.status === "active" &&
        sameAccount(account.accountLast4, account.routingReference),
    );

    const pending = openRequests.find(
      (request) =>
        request.kind === "bank" &&
        isOpenRequest(request) &&
        sameAccount(request.data.accountLast4, request.data.routingReference),
    );

    if (existing)
      errors.accountReference =
        existing.id === replacing?.id
          ? "This is the account you're replacing. Enter the new account's details."
          : "This account is already on your profile.";
    else if (pending)
      errors.accountReference = `A request for this account is already in progress (${pending.id}).`;
  }

  if (!CURRENCIES.some((currency) => currency.value === values.currency))
    errors.currency = "Choose a supported currency.";

  errors.reason = reasonError(values.reason);

  if (values.documents.length === 0)
    errors.documents =
      "Upload a cancelled cheque or bank letter so ARB finance can verify the account.";

  if (!values.acknowledged)
    errors.acknowledged =
      "Confirm that payments keep going to the current account until this is approved.";

  return compact(errors);
};

export const validateInviteRequest = (
  values: InviteRequestValues,
  members: readonly TeamMember[],
  pendingInvites: readonly BusinessRequest[],
): FieldErrors<InviteRequestValues> => {
  const errors: FieldErrors<InviteRequestValues> = {};
  const email = clean(values.email).toLowerCase();

  errors.name = textError(
    values.name,
    "their name",
    BUSINESS_LIMITS.maxName,
    2,
  );
  if (!errors.name && !PERSON_NAME.test(clean(values.name)))
    errors.name = "Use letters, spaces, apostrophes or hyphens only.";

  if (!email) errors.email = "Enter their work email.";
  else if (
    email.length > BUSINESS_LIMITS.maxEmail ||
    !EMAIL_PATTERN.test(email)
  )
    errors.email = "Enter a valid email, like name@company.com.";
  else if (
    members.some(
      (member) =>
        member.status !== "revoked" && member.email.toLowerCase() === email,
    )
  )
    errors.email = "This person is already a member of your team.";
  else if (
    pendingInvites.some(
      (request) =>
        request.kind === "invite" && request.data.email.toLowerCase() === email,
    )
  )
    errors.email =
      "An invitation to this email is already waiting to be accepted.";

  if (clean(values.message).length > BUSINESS_LIMITS.maxInviteMessage)
    errors.message = `Use ${BUSINESS_LIMITS.maxInviteMessage} characters or fewer.`;

  return compact(errors);
};

export const validateRespond = (
  values: RespondRequestValues,
): FieldErrors<RespondRequestValues> =>
  compact({
    message: textError(
      values.message,
      "your answer",
      BUSINESS_LIMITS.maxMessage,
      BUSINESS_LIMITS.minReason,
    ),
  });

export const validateMemberAccess = (
  values: MemberAccessValues,
  member: TeamMember,
): FieldErrors<MemberAccessValues> => {
  const errors: FieldErrors<MemberAccessValues> = {};
  if (values.role === member.role && values.status === member.status)
    errors.role = "Nothing has changed yet.";
  if (values.status !== "active" && values.status !== member.status) {
    errors.note = textError(
      values.note,
      "a short note for the audit log",
      BUSINESS_LIMITS.maxNote,
      5,
    );
  } else if (clean(values.note).length > BUSINESS_LIMITS.maxNote) {
    errors.note = `Use ${BUSINESS_LIMITS.maxNote} characters or fewer.`;
  }
  return compact(errors);
};

/* ------------------------------------------------------------------ */
/* Status, permissions and progress                                    */
/* ------------------------------------------------------------------ */

export const isOpenRequest = (request: BusinessRequest) =>
  OPEN_STATUSES.includes(request.status);

export const getRequestStatusMeta = (request: BusinessRequest) =>
  (request.kind === "invite" ? INVITE_STATUS_META : REQUEST_STATUS_META)[
    request.status
  ];

export const getRequestPermissions = (
  request: BusinessRequest,
  now = Date.now(),
): BusinessRequestPermissions => {
  const isOpen = isOpenRequest(request);
  return {
    isOpen,
    canWithdraw: isOpen,
    canRespond: request.status === "info_requested",
    canResubmit:
      request.kind !== "invite" &&
      request.status === "rejected" &&
      !request.resubmittedAs,
    canResend:
      request.kind === "invite" &&
      (request.status === "expired" || request.status === "rejected") &&
      request.sendCount < BUSINESS_LIMITS.maxResends,
    needsAction: request.status === "info_requested",
    reviewOverdue:
      request.kind !== "invite" &&
      request.status === "under_review" &&
      request.reviewDueAt !== null &&
      new Date(request.reviewDueAt).getTime() < now,
  };
};

export const isRequestActionKey = (
  value: string | undefined,
): value is BusinessRequestActionKey =>
  (REQUEST_ACTION_KEYS as readonly string[]).includes(value ?? "");

export const getRequestActionAvailability = (
  action: BusinessRequestActionKey,
  request: BusinessRequest,
): BusinessAvailability => {
  const permissions = getRequestPermissions(request);
  if (action === "respond") {
    return permissions.canRespond
      ? { allowed: true }
      : {
          allowed: false,
          reason:
            "ARB isn't waiting for an answer on this request right now, so there's nothing to reply to.",
        };
  }
  if (permissions.canResubmit) return { allowed: true };
  if (request.resubmittedAs)
    return {
      allowed: false,
      reason: `This request was already resubmitted as ${request.resubmittedAs}.`,
      openRequestId: request.resubmittedAs,
    };
  return {
    allowed: false,
    reason:
      request.kind === "invite"
        ? "Invitations are resent from the request page, not resubmitted."
        : "Only rejected requests can be resubmitted.",
  };
};

/** Can a new request of this kind be started right now? */
export const getCreateAvailability = (
  kind: BusinessRequestKind,
  workspace: BusinessWorkspace,
  targetId: string | null = null,
): BusinessAvailability => {
  const open = workspace.requests.filter(isOpenRequest);

  if (kind === "profile") {
    const existing = open.find((request) => request.kind === "profile");
    if (existing)
      return {
        allowed: false,
        reason: `You already have a profile update in progress (${existing.id}). Add to it by replying, or withdraw it first.`,
        openRequestId: existing.id,
      };
    return { allowed: true };
  }

  if (kind === "bank") {
    const active = workspace.bankAccounts.filter(
      (account) => account.status === "active",
    );
    if (targetId) {
      if (!active.some((account) => account.id === targetId))
        return {
          allowed: false,
          reason: "This bank account is no longer active on your profile.",
        };
      const existing = open.find(
        (request) =>
          request.kind === "bank" && request.data.accountId === targetId,
      );
      if (existing)
        return {
          allowed: false,
          reason: `A change to this account is already in progress (${existing.id}). Finish or withdraw it first — this stops payments going to the wrong account.`,
          openRequestId: existing.id,
        };
      return { allowed: true };
    }
    const pendingAdds = open.filter(
      (request) => request.kind === "bank" && request.data.action === "add",
    ).length;
    if (active.length + pendingAdds >= BUSINESS_LIMITS.maxBankAccounts)
      return {
        allowed: false,
        reason: `You can keep up to ${BUSINESS_LIMITS.maxBankAccounts} payment accounts, including ones waiting for verification. Replace an existing account instead.`,
      };
    return { allowed: true };
  }

  if (kind === "address") {
    const addressId = targetId;
    if (addressId) {
      if (!workspace.addresses.some((address) => address.id === addressId))
        return {
          allowed: false,
          reason: "This address no longer exists on your profile.",
        };
      const existing = open.find(
        (request) =>
          request.kind === "address" && request.data.addressId === addressId,
      );
      if (existing)
        return {
          allowed: false,
          reason: `A change to this address is already in progress (${existing.id}).`,
          openRequestId: existing.id,
        };
      return { allowed: true };
    }
    const pendingAdds = open.filter(
      (request) => request.kind === "address" && request.data.action === "add",
    ).length;
    if (
      workspace.addresses.length + pendingAdds >=
      BUSINESS_LIMITS.maxAddresses
    )
      return {
        allowed: false,
        reason: `You can keep up to ${BUSINESS_LIMITS.maxAddresses} addresses, including ones waiting for review. Edit an existing address instead.`,
      };
    return { allowed: true };
  }

  const seats =
    workspace.members.filter((member) => member.status !== "revoked").length +
    open.filter((request) => request.kind === "invite").length;
  if (seats >= BUSINESS_LIMITS.maxMembers)
    return {
      allowed: false,
      reason: `Your plan allows ${BUSINESS_LIMITS.maxMembers} team members, including pending invitations. Revoke someone's access or cancel an invitation first.`,
    };
  return { allowed: true };
};

export const getRequestProgress = (
  request: BusinessRequest,
): { current: number; failed: boolean; label?: string } => {
  const steps = PROGRESS_STEPS[request.kind];
  const failedLabel = getRequestStatusMeta(request).label;

  if (request.status === "approved")
    return { current: steps.length, failed: false };

  if (request.kind === "invite") {
    return request.status === "under_review"
      ? { current: 1, failed: false }
      : { current: 1, failed: true, label: failedLabel };
  }

  const reached = request.kind === "bank" && request.verifiedAt ? 2 : 1;
  if (isOpenRequest(request)) return { current: reached, failed: false };
  if (request.status === "rejected")
    return {
      current: request.kind === "bank" ? reached : 2,
      failed: true,
      label: failedLabel,
    };
  return { current: reached, failed: true, label: failedLabel };
};

export const getRequestNextSteps = (request: BusinessRequest): string[] => {
  const permissions = getRequestPermissions(request);

  if (request.kind === "invite") {
    switch (request.status) {
      case "under_review":
        return [
          `${request.data.name} opens the invitation email and accepts.`,
          "They sign in with their own mobile number.",
          `They start as ${request.data.role} — you can change this later.`,
        ];
      case "approved":
        return [
          "Manage their role or access from Team members.",
          "Revoke access straight away if they leave your business.",
        ];
      default:
        return permissions.canResend
          ? [
              "Check the email address with your colleague.",
              "Resend the invitation.",
            ]
          : ["Start a new invitation from Team members."];
    }
  }

  switch (request.status) {
    case "under_review":
      return request.kind === "bank"
        ? [
            request.verifiedAt
              ? "Account verified — ARB finance gives final approval."
              : "ARB finance verifies the account with a small test deposit.",
            "Payments keep going to your current account until approval.",
            "You'll be notified when the new account becomes active.",
          ]
        : [
            "The ARB vendor team checks the change against your documents.",
            "They may ask you a question — you'll see it here.",
            "Once approved, the change goes live on your profile.",
          ];
    case "info_requested":
      return [
        "Reply with the information ARB asked for.",
        "The review restarts as soon as you answer.",
      ];
    case "approved":
      return ["Nothing else to do — the change is live."];
    case "rejected":
      return permissions.canResubmit
        ? [
            "Read ARB's reason above.",
            "Fix the details and resubmit — your answers are kept.",
          ]
        : ["This request was resubmitted. Follow the newer request."];
    default:
      return ["Start a new request whenever you're ready."];
  }
};

export const matchesRequestFilter = (
  request: BusinessRequest,
  filter: BusinessRequestFilter,
) => {
  switch (filter) {
    case "needs_action":
      return request.status === "info_requested";
    case "open":
      return isOpenRequest(request);
    case "closed":
      return !isOpenRequest(request);
    default:
      return true;
  }
};

/* ------------------------------------------------------------------ */
/* Display helpers                                                     */
/* ------------------------------------------------------------------ */

export interface ProfileChangeRow {
  label: string;
  current: string;
  proposed: string;
  changed: boolean;
}

export const getProfileChanges = (
  current: ProfileDetails & { legalName: string },
  proposed: ProfileDetails & { legalName: string },
): ProfileChangeRow[] => {
  const row = (label: string, a: string, b: string): ProfileChangeRow => ({
    label,
    current: clean(a),
    proposed: clean(b),
    changed: normalized(a) !== normalized(b),
  });
  return [
    row("Legal business name", current.legalName, proposed.legalName),
    row(
      "Registration identifier",
      current.registrationIdentifier,
      proposed.registrationIdentifier,
    ),
    row("What you supply", current.capability, proposed.capability),
    row("Primary contact", current.contactName, proposed.contactName),
    row("Contact email", current.contactEmail, proposed.contactEmail),
    row("Preferred currency", current.currency, proposed.currency),
  ];
};

export const formatAddress = (
  address: Pick<BusinessAddress, "address" | "city" | "postalCode" | "country">,
) =>
  [
    address.address,
    [address.city, address.postalCode].filter(Boolean).join(" "),
    address.country !== NOT_PROVIDED ? address.country : "",
  ]
    .map(clean)
    .filter(Boolean)
    .join(", ");

export const getRequestSummary = (request: BusinessRequest): string => {
  switch (request.kind) {
    case "profile": {
      const count = getProfileChanges(
        request.data.current,
        request.data.proposed,
      ).filter((row) => row.changed).length;
      return `${count} detail${count === 1 ? "" : "s"} changed`;
    }
    case "address":
      return `${request.data.action === "add" ? "New" : "Edit"} · ${ADDRESS_USAGE_LABELS[request.data.proposed.usage]} · ${request.data.proposed.city}`;
    case "bank":
      return `${request.data.action === "add" ? "New" : "Replace"} · ${request.data.bankName} ···· ${request.data.accountLast4}`;
    case "invite":
      return `${request.data.email} · ${request.data.role}`;
  }
};

export const getRequestStatusNote = (
  request: BusinessRequest,
): string | null => {
  if (request.status === "under_review" && request.kind === "invite")
    return `Link valid until ${formatDate(request.expiresAt)}`;
  if (request.status === "under_review" && request.reviewDueAt)
    return `Decision expected by ${formatDate(request.reviewDueAt)}`;
  if (request.decidedAt) return `Decided ${formatDate(request.decidedAt)}`;
  return null;
};

export const getRequestSupportPath = (request: BusinessRequest) =>
  getSupportCreatePath({
    category: request.kind === "bank" ? "payment" : "onboarding",
    ref: request.id,
    subject: `Question about ${request.id}`,
  });

export const getLatestArbMessage = (request: BusinessRequest) =>
  [...request.messages].reverse().find((message) => message.from === "arb") ??
  null;
