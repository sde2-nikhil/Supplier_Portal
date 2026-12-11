import type { RecordActivityEntry } from "@/components/record/types";
import { STORAGE_KEYS } from "@/constants/storage.keys";
import { isAuthSession } from "@/features/auth/auth.utils";
import { getActiveSupplierMockScope } from "@/features/business-settings/business.service";
import {
  BUSINESS_LIMITS,
  REQUEST_KIND_LABELS,
  REVIEW_TARGET_MS,
} from "@/features/business-settings/requestConstants";
import {
  getCreateAvailability,
  getRequestActionAvailability,
  getRequestPermissions,
  getProfileChanges,
  isOpenRequest,
  validateAddressRequest,
  validateBankRequest,
  validateInviteRequest,
  validateMemberAccess,
  validateProfileRequest,
  validateRespond,
} from "@/features/business-settings/requestUtils";
import type {
  BankAccount,
  BusinessAddress,
  BusinessRequest,
  BusinessRequestActor,
  BusinessRequestDemoAction,
  BusinessRequestMessage,
  BusinessWorkspace,
  CreateBusinessRequestInput,
  MemberAccessValues,
  ProfileDetails,
  RespondRequestValues,
  TeamMember,
} from "@/features/business-settings/types";
import { normalized } from "@/features/business-settings/utils";
import {
  PoServiceError,
  poStore,
  type PoErrorCode,
} from "@/features/purchase-order/purchaseOrders.service";
import { storageService } from "@/services/storage.service";
import type { UploadedFile, UploadFn } from "@/types/upload.types";
import { DURATION } from "@/utils/deadline.utils";
import { simulateUpload } from "@/utils/upload.utils";

/* One in-memory workspace per signed-in user + supplier, like the other mocks. */
const workspaces = new Map<string, BusinessWorkspace>();
let seq = 0;

const fail = (code: PoErrorCode, message: string): never => {
  throw new PoServiceError(code, message);
};

const nowIso = () => new Date().toISOString();
const inMs = (ms: number) => new Date(Date.now() + ms).toISOString();
const daysAgo = (days: number) => inMs(-days * DURATION.DAY);
const nextId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${++seq}`;
const clean = (value: string) => value.trim().replace(/\s+/g, " ");

const assertValid = (errors: object) => {
  const first = Object.values(errors).find(Boolean);
  if (typeof first === "string") fail("validation", first);
};

/** Files can't be kept once the form is gone: keep only their metadata. */
const keepMeta = (files: readonly UploadedFile[]): UploadedFile[] =>
  files.map((file) => ({
    id: file.id,
    name: file.name,
    size: file.size,
    mimeType: file.mimeType,
    uploadedAt: file.uploadedAt,
    uploadedBy: file.uploadedBy,
  }));

const event = (
  actor: BusinessRequestActor,
  title: string,
  description?: string,
  at = nowIso(),
): RecordActivityEntry => ({
  id: nextId("act"),
  at,
  actor,
  title,
  description,
});

const readSession = () => {
  const session = storageService.get(STORAGE_KEYS.session, null, isAuthSession);
  if (!session) return fail("not_found", "Sign in to manage your business.");
  return session;
};

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

const seed = (): BusinessWorkspace => {
  const session = readSession();
  const company = session.supplier.name.trim() || "Your business";
  const country = session.supplier.country.trim() || "India";
  const you = session.user.name.trim() || "You";

  const addresses: BusinessAddress[] = [
    {
      id: "addr-registered",
      label: "Head office",
      usage: "registered",
      address: "Plot 14, Sample Industrial Estate",
      city: "Pune",
      postalCode: "411019",
      country,
      updatedAt: daysAgo(210),
    },
    {
      id: "addr-dispatch",
      label: "Warehouse 3",
      usage: "dispatch",
      address: "Gate 2, Sample Logistics Park",
      city: "Chakan",
      postalCode: "410501",
      country,
      updatedAt: daysAgo(95),
    },
  ];

  const bankAccounts: BankAccount[] = [
    {
      id: "bank-1",
      bankName: "Sample Bank",
      beneficiaryName: company,
      accountLast4: "4028",
      routingReference: "SMPL0001234",
      currency: "USD",
      verifiedAt: daysAgo(180),
      status: "active",
      isPrimary: true,
    },
  ];

  const members: TeamMember[] = [
    {
      id: "current-user",
      name: you,
      email: "",
      role: session.user.roleLabel.trim() || "Supplier administrator",
      isCurrentUser: true,
      status: "active",
      joinedAt: daysAgo(240),
      statusNote: null,
      activity: [
        event(
          "system",
          "Created the business account",
          undefined,
          daysAgo(240),
        ),
      ],
      revision: 1,
    },
    {
      id: "member-finance",
      name: "Priya Sharma",
      email: "finance@example.com",
      role: "Finance user",
      isCurrentUser: false,
      status: "active",
      joinedAt: daysAgo(58),
      statusNote: null,
      activity: [
        event("member", "Accepted the invitation", undefined, daysAgo(58)),
      ],
      revision: 1,
    },
    {
      id: "member-dispatch",
      name: "Arjun Mehta",
      email: "dispatch@example.com",
      role: "Dispatch coordinator",
      isCurrentUser: false,
      status: "suspended",
      joinedAt: daysAgo(130),
      statusNote: "Seasonal staff — paused until the next peak season.",
      activity: [
        event("member", "Accepted the invitation", undefined, daysAgo(130)),
        event(
          "supplier",
          "Access suspended",
          "Seasonal staff — paused until the next peak season.",
          daysAgo(20),
        ),
      ],
      revision: 2,
    },
  ];

  const askedAt = daysAgo(1);
  const requests: BusinessRequest[] = [
    {
      id: "BRQ-0002",
      kind: "address",
      title: "Add returns address",
      status: "info_requested",
      createdAt: daysAgo(3),
      lastUpdated: askedAt,
      reviewDueAt: null,
      expiresAt: null,
      verifiedAt: null,
      decidedAt: null,
      decisionNote: null,
      resubmittedFrom: null,
      resubmittedAs: null,
      sendCount: 1,
      data: {
        action: "add",
        addressId: null,
        previous: null,
        proposed: {
          label: "Returns desk",
          usage: "returns",
          address: "Unit 7, Sample Trade Centre",
          city: "Pune",
          postalCode: "411014",
          country,
        },
        reason:
          "Returns should go to our new quality desk instead of the warehouse.",
      },
      messages: [
        {
          id: "msg-seed-1",
          at: askedAt,
          from: "arb",
          text: "Please share a lease agreement or utility bill for Unit 7 so we can confirm the address.",
          documents: [],
        },
      ],
      activity: [
        event("supplier", "Request submitted", undefined, daysAgo(3)),
        event("arb", "ARB asked for more information", undefined, askedAt),
      ],
      revision: 2,
    },
    {
      id: "BRQ-0001",
      kind: "invite",
      title: "Invite Priya Sharma",
      status: "approved",
      createdAt: daysAgo(60),
      lastUpdated: daysAgo(58),
      reviewDueAt: null,
      expiresAt: daysAgo(53),
      verifiedAt: null,
      decidedAt: daysAgo(58),
      decisionNote: null,
      resubmittedFrom: null,
      resubmittedAs: null,
      sendCount: 1,
      data: {
        name: "Priya Sharma",
        email: "finance@example.com",
        role: "Finance user",
        message: "",
        memberId: "member-finance",
      },
      messages: [],
      activity: [
        event("supplier", "Invitation sent", undefined, daysAgo(60)),
        event("member", "Invitation accepted", undefined, daysAgo(58)),
      ],
      revision: 2,
    },
  ];

  return { addresses, bankAccounts, members, requests, profileDetails: {} };
};

/** Invitations expire on their own; apply that whenever data is read. */
const sweep = (workspace: BusinessWorkspace): BusinessWorkspace => {
  const now = Date.now();
  let changed = false;
  const requests = workspace.requests.map((request) => {
    if (
      request.kind === "invite" &&
      request.status === "under_review" &&
      request.expiresAt &&
      new Date(request.expiresAt).getTime() < now
    ) {
      changed = true;
      return {
        ...request,
        status: "expired" as const,
        lastUpdated: request.expiresAt,
        activity: [
          ...request.activity,
          event("system", "Invitation expired", undefined, request.expiresAt),
        ],
        revision: request.revision + 1,
      };
    }
    return request;
  });
  return changed ? { ...workspace, requests } : workspace;
};

const scope = () => getActiveSupplierMockScope();

const read = (): BusinessWorkspace => {
  const key = scope();
  const current = sweep(workspaces.get(key) ?? seed());
  workspaces.set(key, current);
  return current;
};

const write = (next: BusinessWorkspace) => {
  workspaces.set(scope(), next);
};

const findRequest = (id: string): BusinessRequest =>
  read().requests.find((request) => request.id === id) ??
  fail("not_found", `Request ${id} could not be found.`);

const findMember = (id: string): TeamMember =>
  read().members.find((member) => member.id === id) ??
  fail("not_found", "This team member could not be found.");

const assertFresh = (request: { revision: number }, revision: number) => {
  if (request.revision !== revision)
    fail(
      "stale",
      "This was updated since you opened it. Reload to see the latest version.",
    );
};

const saveRequest = (
  request: BusinessRequest,
  patch: (
    workspace: BusinessWorkspace,
  ) => Partial<BusinessWorkspace> = () => ({}),
): BusinessRequest => {
  const next = {
    ...request,
    revision: request.revision + 1,
    lastUpdated: nowIso(),
  };
  const workspace = read();
  write({
    ...workspace,
    ...patch(workspace),
    requests: workspace.requests.map((item) =>
      item.id === next.id ? next : item,
    ),
  });
  return structuredClone(next);
};

const nextRequestId = () => {
  const last = read().requests.reduce((max, request) => {
    const number = Number(request.id.match(/\d+$/)?.[0]);
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);
  return `BRQ-${String(last + 1).padStart(4, "0")}`;
};

/* ------------------------------------------------------------------ */
/* Building requests                                                   */
/* ------------------------------------------------------------------ */

type CurrentProfile = ProfileDetails & { legalName: string };

const buildRequest = (
  input: CreateBusinessRequestInput,
  current: CurrentProfile,
  resubmittedFrom: string | null,
): BusinessRequest => {
  const workspace = read();
  const at = nowIso();
  const base = {
    id: nextRequestId(),
    status: "under_review" as const,
    createdAt: at,
    lastUpdated: at,
    reviewDueAt:
      input.kind === "invite" ? null : inMs(REVIEW_TARGET_MS[input.kind]),
    expiresAt: input.kind === "invite" ? inMs(REVIEW_TARGET_MS.invite) : null,
    verifiedAt: null,
    decidedAt: null,
    decisionNote: null,
    resubmittedFrom,
    resubmittedAs: null,
    sendCount: 1,
    messages: [] as BusinessRequestMessage[],
    revision: 1,
  };
  const submitted = event(
    "supplier",
    input.kind === "invite"
      ? "Invitation sent"
      : resubmittedFrom
        ? `Resubmitted (replaces ${resubmittedFrom})`
        : "Request submitted",
  );

  switch (input.kind) {
    case "profile": {
      const v = input.values;
      assertValid(validateProfileRequest(v, current));
      const proposed = {
        legalName: clean(v.legalName),
        registrationIdentifier: clean(v.registrationIdentifier).toUpperCase(),
        capability: clean(v.capability),
        contactName: clean(v.contactName),
        contactEmail: clean(v.contactEmail).toLowerCase(),
        currency: v.currency,
      };
      return {
        ...base,
        kind: "profile",
        title: "Update business details",
        data: {
          current,
          proposed,
          reason: clean(v.reason),
          documents: keepMeta(v.documents),
        },
        activity: [submitted],
      };
    }
    case "address": {
      const v = input.values;
      const editing = input.addressId
        ? (workspace.addresses.find(
            (address) => address.id === input.addressId,
          ) ??
          fail(
            "invalid_state",
            "This address no longer exists on your profile.",
          ))
        : null;
      assertValid(validateAddressRequest(v, workspace.addresses, editing));
      return {
        ...base,
        kind: "address",
        title: editing ? `Change ${editing.label}` : `Add ${clean(v.label)}`,
        data: {
          action: editing ? "edit" : "add",
          addressId: editing?.id ?? null,
          previous: editing ? structuredClone(editing) : null,
          proposed: {
            label: clean(v.label),
            usage: v.usage,
            address: clean(v.address),
            city: clean(v.city),
            postalCode: clean(v.postalCode).toUpperCase(),
            country: clean(v.country),
          },
          reason: clean(v.reason),
        },
        activity: [submitted],
      };
    }
    case "bank": {
      const v = input.values;
      const active = workspace.bankAccounts.filter(
        (account) => account.status === "active",
      );
      const replacing = input.accountId
        ? (active.find((account) => account.id === input.accountId) ??
          fail(
            "invalid_state",
            "This bank account is no longer active on your profile.",
          ))
        : null;
      assertValid(
        validateBankRequest(
          v,
          workspace.bankAccounts,
          replacing,
          workspace.requests,
        ),
      );
      return {
        ...base,
        kind: "bank",
        title: replacing
          ? `Replace ${replacing.bankName} ···· ${replacing.accountLast4}`
          : `Add ${clean(v.bankName)} account`,
        data: {
          action: replacing ? "replace" : "add",
          accountId: replacing?.id ?? null,
          previous: replacing ? structuredClone(replacing) : null,
          beneficiaryName: clean(v.beneficiaryName),
          bankName: clean(v.bankName),
          accountLast4: v.accountReference.trim().slice(-4),
          routingReference: v.routingReference.trim().toUpperCase(),
          currency: v.currency,
          makePrimary:
            v.makePrimary ||
            active.length === 0 ||
            Boolean(replacing?.isPrimary),
          reason: clean(v.reason),
          documents: keepMeta(v.documents),
        },
        activity: [submitted],
      };
    }
    case "invite": {
      const v = input.values;
      assertValid(
        validateInviteRequest(
          v,
          workspace.members,
          workspace.requests.filter(
            (request) => request.kind === "invite" && isOpenRequest(request),
          ),
        ),
      );
      return {
        ...base,
        kind: "invite",
        title: `Invite ${clean(v.name)}`,
        data: {
          name: clean(v.name),
          email: clean(v.email).toLowerCase(),
          role: v.role,
          message: clean(v.message),
          memberId: null,
        },
        activity: [submitted],
      };
    }
  }
};

/** Applies an approved request to the workspace data shown on the tabs. */
const applyApproval = (
  request: BusinessRequest,
  workspace: BusinessWorkspace,
): Partial<BusinessWorkspace> => {
  const at = nowIso();
  switch (request.kind) {
    case "profile": {
      // The legal name is applied by ARB to contracts, not to the workspace.
      const proposed = request.data.proposed;
      return {
        profileDetails: {
          ...workspace.profileDetails,
          registrationIdentifier: proposed.registrationIdentifier,
          capability: proposed.capability,
          contactName: proposed.contactName,
          contactEmail: proposed.contactEmail,
          currency: proposed.currency,
        },
      };
    }
    case "address": {
      const { proposed, addressId } = request.data;
      if (
        addressId &&
        workspace.addresses.some((address) => address.id === addressId)
      ) {
        return {
          addresses: workspace.addresses.map((address) =>
            address.id === addressId
              ? { ...address, ...proposed, updatedAt: at }
              : address,
          ),
        };
      }
      return {
        addresses: [
          ...workspace.addresses,
          { ...proposed, id: nextId("addr"), updatedAt: at },
        ],
      };
    }
    case "bank": {
      const { accountId, makePrimary } = request.data;
      const replaced = workspace.bankAccounts.find(
        (account) => account.id === accountId && account.status === "active",
      );
      const othersHavePrimary = workspace.bankAccounts.some(
        (account) =>
          account.status === "active" &&
          account.isPrimary &&
          account.id !== replaced?.id,
      );
      const primary = makePrimary || !othersHavePrimary;
      const added: BankAccount = {
        id: nextId("bank"),
        bankName: request.data.bankName,
        beneficiaryName: request.data.beneficiaryName,
        accountLast4: request.data.accountLast4,
        routingReference: request.data.routingReference,
        currency: request.data.currency,
        verifiedAt: request.verifiedAt ?? at,
        status: "active",
        isPrimary: primary,
      };
      return {
        bankAccounts: [
          added,
          ...workspace.bankAccounts.map((account) =>
            account.id === replaced?.id
              ? { ...account, status: "previous" as const, isPrimary: false }
              : primary
                ? { ...account, isPrimary: false }
                : account,
          ),
        ],
      };
    }
    case "invite":
      return {};
  }
};

const targetOf = (input: CreateBusinessRequestInput) =>
  input.kind === "address"
    ? input.addressId
    : input.kind === "bank"
      ? input.accountId
      : null;

const DEMO_QUESTIONS: Record<BusinessRequest["kind"], string> = {
  profile:
    "Please upload the latest registration certificate showing the new details.",
  address:
    "Please share a lease agreement or utility bill that shows this address.",
  bank: "The beneficiary name doesn't match your legal name. Please upload a bank letter confirming the account holder.",
  invite: "",
};

const snapshot = (): BusinessWorkspace => {
  const copy = structuredClone(read());
  copy.requests.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  return copy;
};

export const businessRequestsService = {
  async getWorkspace(signal?: AbortSignal): Promise<BusinessWorkspace> {
    return poStore.wait(undefined, 450, signal).then(snapshot);
  },

  async setPrimaryAccount(
    accountId: string,
    expectedPrimaryId: string | null,
  ): Promise<BusinessWorkspace> {
    await poStore.wait(undefined, 450);
    const workspace = read();
    const target =
      workspace.bankAccounts.find(
        (account) => account.id === accountId && account.status === "active",
      ) ??
      fail("stale", "This bank account is no longer active on your profile.");
    const primary = workspace.bankAccounts.find(
      (account) => account.status === "active" && account.isPrimary,
    );
    if ((primary?.id ?? null) !== expectedPrimaryId)
      fail(
        "stale",
        "Your primary account changed since you opened this page. Reload to see the latest.",
      );
    if (target.isPrimary)
      fail("invalid_state", "This is already your primary account.");
    const replacing = workspace.requests.find(
      (request) =>
        request.kind === "bank" &&
        isOpenRequest(request) &&
        request.data.accountId === accountId,
    );
    if (replacing)
      fail(
        "invalid_state",
        `This account is being replaced (${replacing.id}). Finish or withdraw that request first.`,
      );
    write({
      ...workspace,
      bankAccounts: workspace.bankAccounts.map((account) =>
        account.status === "active"
          ? { ...account, isPrimary: account.id === accountId }
          : account,
      ),
    });
    return snapshot();
  },

  async getRequest(id: string, signal?: AbortSignal): Promise<BusinessRequest> {
    await poStore.wait(undefined, 350, signal);
    return structuredClone(findRequest(id));
  },

  async getMember(id: string, signal?: AbortSignal): Promise<TeamMember> {
    await poStore.wait(undefined, 300, signal);
    return structuredClone(findMember(id));
  },

  uploadDocument: ((file, handlers) =>
    simulateUpload(file, handlers, "You")) satisfies UploadFn,

  async createRequest(
    input: CreateBusinessRequestInput,
    current: CurrentProfile,
  ): Promise<BusinessRequest> {
    await poStore.wait(undefined, 650);
    const availability = getCreateAvailability(
      input.kind,
      read(),
      targetOf(input),
    );
    if (!availability.allowed) fail("invalid_state", availability.reason);
    const request = buildRequest(input, current, null);
    const workspace = read();
    write({ ...workspace, requests: [request, ...workspace.requests] });
    return structuredClone(request);
  },

  async resubmit(
    id: string,
    input: CreateBusinessRequestInput,
    current: CurrentProfile,
    revision: number,
  ): Promise<BusinessRequest> {
    await poStore.wait(undefined, 650);
    const previous = findRequest(id);
    assertFresh(previous, revision);
    const availability = getRequestActionAvailability("resubmit", previous);
    if (!availability.allowed) fail("invalid_state", availability.reason);
    if (input.kind !== previous.kind)
      fail("validation", "A resubmission must be the same kind of request.");
    // A newer request of the same kind may have been started meanwhile.
    const blocking = getCreateAvailability(input.kind, read(), targetOf(input));
    if (!blocking.allowed) fail("invalid_state", blocking.reason);

    const request = buildRequest(input, current, previous.id);
    const workspace = read();
    const closed: BusinessRequest = {
      ...previous,
      resubmittedAs: request.id,
      lastUpdated: nowIso(),
      revision: previous.revision + 1,
      activity: [
        ...previous.activity,
        event("supplier", `Resubmitted as ${request.id}`),
      ],
    };
    write({
      ...workspace,
      requests: [
        request,
        ...workspace.requests.map((item) =>
          item.id === closed.id ? closed : item,
        ),
      ],
    });
    return structuredClone(request);
  },

  async withdraw(id: string, revision: number): Promise<BusinessRequest> {
    await poStore.wait(undefined, 450);
    const request = findRequest(id);
    assertFresh(request, revision);
    if (!getRequestPermissions(request).canWithdraw)
      fail(
        "invalid_state",
        "This request is no longer in review, so it can't be withdrawn.",
      );
    return saveRequest({
      ...request,
      status: "withdrawn",
      decidedAt: nowIso(),
      reviewDueAt: null,
      activity: [
        ...request.activity,
        event(
          "supplier",
          request.kind === "invite"
            ? "Invitation cancelled"
            : "You withdrew the request",
        ),
      ],
    });
  },

  async respond(
    id: string,
    values: RespondRequestValues,
    revision: number,
  ): Promise<BusinessRequest> {
    assertValid(validateRespond(values));
    await poStore.wait(undefined, 550);
    const request = findRequest(id);
    assertFresh(request, revision);
    if (!getRequestPermissions(request).canRespond)
      fail(
        "invalid_state",
        "ARB isn't waiting for an answer on this request any more.",
      );
    const at = nowIso();
    return saveRequest({
      ...request,
      status: "under_review",
      reviewDueAt:
        request.kind === "invite" ? null : inMs(REVIEW_TARGET_MS[request.kind]),
      messages: [
        ...request.messages,
        {
          id: nextId("msg"),
          at,
          from: "supplier",
          text: values.message.trim(),
          documents: keepMeta(values.documents),
        },
      ],
      activity: [
        ...request.activity,
        event(
          "supplier",
          "You replied to ARB",
          values.documents.length
            ? `${values.documents.length} document(s) attached`
            : undefined,
        ),
      ],
    });
  },

  async resend(id: string, revision: number): Promise<BusinessRequest> {
    await poStore.wait(undefined, 450);
    const request = findRequest(id);
    assertFresh(request, revision);
    const permissions = getRequestPermissions(request);
    if (!permissions.canResend)
      fail(
        "invalid_state",
        request.kind === "invite" &&
          request.sendCount >= BUSINESS_LIMITS.maxResends
          ? `An invitation can be sent ${BUSINESS_LIMITS.maxResends} times. Check the email with your colleague and start a new invitation.`
          : "This invitation can't be resent right now.",
      );
    const workspace = read();
    if (
      request.kind === "invite" &&
      workspace.members.some(
        (member) =>
          member.status !== "revoked" &&
          normalized(member.email) === normalized(request.data.email),
      )
    )
      fail("invalid_state", "This person is already a member of your team.");
    return saveRequest({
      ...request,
      status: "under_review",
      expiresAt: inMs(REVIEW_TARGET_MS.invite),
      decidedAt: null,
      decisionNote: null,
      sendCount: request.sendCount + 1,
      activity: [
        ...request.activity,
        event(
          "supplier",
          "Invitation resent",
          `Send ${request.sendCount + 1} of ${BUSINESS_LIMITS.maxResends}`,
        ),
      ],
    });
  },

  async updateMember(
    id: string,
    values: MemberAccessValues,
    revision: number,
  ): Promise<TeamMember> {
    await poStore.wait(undefined, 500);
    const member = findMember(id);
    assertFresh(member, revision);
    if (member.isCurrentUser)
      fail(
        "invalid_state",
        "You can't change your own access. Ask another administrator.",
      );
    if (member.status === "revoked")
      fail(
        "invalid_state",
        "Revoked access can't be restored. Send a new invitation instead.",
      );
    assertValid(validateMemberAccess(values, member));

    const note = clean(values.note);
    const entries: RecordActivityEntry[] = [];
    if (values.role !== member.role)
      entries.push(
        event("supplier", "Role changed", `${member.role} → ${values.role}`),
      );
    if (values.status !== member.status)
      entries.push(
        event(
          "supplier",
          values.status === "active"
            ? "Access restored"
            : values.status === "suspended"
              ? "Access suspended"
              : "Access revoked",
          note || undefined,
        ),
      );

    const next: TeamMember = {
      ...member,
      role: values.role,
      status: values.status,
      statusNote: values.status === "active" ? null : note || member.statusNote,
      activity: [...member.activity, ...entries],
      revision: member.revision + 1,
    };
    const workspace = read();
    write({
      ...workspace,
      members: workspace.members.map((item) => (item.id === id ? next : item)),
    });
    return structuredClone(next);
  },

  /** Demo only — simulates ARB (or the invited colleague). */
  async demoAction(
    id: string,
    action: BusinessRequestDemoAction,
  ): Promise<BusinessRequest> {
    await poStore.wait(undefined, 450);
    const request = findRequest(id);
    const isReview = request.status === "under_review";
    const notOpen = () =>
      fail("invalid_state", "This step doesn't apply to the request any more.");

    switch (action) {
      case "request_info":
        if (!isReview || request.kind === "invite") return notOpen();
        return saveRequest({
          ...request,
          status: "info_requested",
          reviewDueAt: null,
          messages: [
            ...request.messages,
            {
              id: nextId("msg"),
              at: nowIso(),
              from: "arb",
              text: DEMO_QUESTIONS[request.kind],
              documents: [],
            },
          ],
          activity: [
            ...request.activity,
            event("arb", "ARB asked for more information"),
          ],
        });

      case "verify_bank":
        if (!isReview || request.kind !== "bank" || request.verifiedAt)
          return notOpen();
        return saveRequest({
          ...request,
          verifiedAt: nowIso(),
          activity: [
            ...request.activity,
            event(
              "arb",
              "Account verified",
              "Test deposit matched the account holder",
            ),
          ],
        });

      case "fail_bank":
        if (!isReview || request.kind !== "bank" || request.verifiedAt)
          return notOpen();
        return saveRequest({
          ...request,
          status: "rejected",
          decidedAt: nowIso(),
          reviewDueAt: null,
          decisionNote:
            "The test deposit bounced. Check the account reference and IFSC code, then resubmit.",
          activity: [...request.activity, event("arb", "Verification failed")],
        });

      case "approve": {
        if (!isReview || request.kind === "invite") return notOpen();
        if (request.kind === "bank" && !request.verifiedAt)
          fail("invalid_state", "Verify the bank account before approving it.");
        const nameChanged =
          request.kind === "profile" &&
          getProfileChanges(request.data.current, request.data.proposed)[0]
            ?.changed;
        return saveRequest(
          {
            ...request,
            status: "approved",
            decidedAt: nowIso(),
            reviewDueAt: null,
            decisionNote: nameChanged
              ? "ARB updates the legal name on your contracts. In this demo the workspace keeps its current name."
              : null,
            activity: [
              ...request.activity,
              event(
                "arb",
                "Approved",
                `${REQUEST_KIND_LABELS[request.kind]} is now live`,
              ),
            ],
          },
          (workspace) => applyApproval(request, workspace),
        );
      }

      case "reject":
        if (!isReview || request.kind === "invite") return notOpen();
        return saveRequest({
          ...request,
          status: "rejected",
          decidedAt: nowIso(),
          reviewDueAt: null,
          decisionNote:
            "The supporting document doesn't match the details in the request. Upload a clearer, current copy and resubmit.",
          activity: [...request.activity, event("arb", "Rejected")],
        });

      case "accept_invite": {
        if (!isReview || request.kind !== "invite") return notOpen();
        const memberId = nextId("member");
        const at = nowIso();
        return saveRequest(
          {
            ...request,
            status: "approved",
            decidedAt: at,
            data: { ...request.data, memberId },
            activity: [
              ...request.activity,
              event("member", "Invitation accepted"),
            ],
          },
          (workspace) => ({
            members: [
              ...workspace.members,
              {
                id: memberId,
                name: request.data.name,
                email: request.data.email,
                role: request.data.role,
                isCurrentUser: false,
                status: "active",
                joinedAt: at,
                statusNote: null,
                activity: [
                  event("member", "Joined from invitation", request.id, at),
                ],
                revision: 1,
              },
            ],
          }),
        );
      }

      case "decline_invite":
        if (!isReview || request.kind !== "invite") return notOpen();
        return saveRequest({
          ...request,
          status: "rejected",
          decidedAt: nowIso(),
          activity: [
            ...request.activity,
            event("member", "Invitation declined"),
          ],
        });

      case "expire_invite":
        if (!isReview || request.kind !== "invite") return notOpen();
        return saveRequest({
          ...request,
          status: "expired",
          expiresAt: nowIso(),
          decidedAt: nowIso(),
          activity: [
            ...request.activity,
            event("system", "Invitation expired"),
          ],
        });

      default:
        return fail("validation", "Unknown demo action.");
    }
  },
};
