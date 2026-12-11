import AddressRequestForm from "@/features/business-settings/components/forms/AddressRequestForm";
import BankRequestForm from "@/features/business-settings/components/forms/BankRequestForm";
import InviteMemberForm from "@/features/business-settings/components/forms/InviteMemberForm";
import ProfileRequestForm from "@/features/business-settings/components/forms/ProfileRequestForm";
import { NOT_PROVIDED } from "@/features/business-settings/constants";
import { isOpenRequest } from "@/features/business-settings/requestUtils";
import type {
  BusinessRequest,
  BusinessRequestKind,
  BusinessWorkspace,
  CreateBusinessRequestInput,
  ProfileDetails,
  SettingsContext,
} from "@/features/business-settings/types";
import { type FC } from "react";

export type CurrentProfile = ProfileDetails & { legalName: string };

interface RequestKindFormProps {
  kind: BusinessRequestKind;
  workspace: BusinessWorkspace;
  context: SettingsContext;
  targetId: string | null;
  resubmit?: BusinessRequest;
  submitLabel: string;
  send: (
    input: CreateBusinessRequestInput,
    current: CurrentProfile,
  ) => Promise<BusinessRequest>;
  onDone: (request: BusinessRequest) => void;
  onCancel: () => void;
  onReload?: () => void;
}

const RequestKindForm: FC<RequestKindFormProps> = ({
  kind,
  workspace,
  context,
  targetId,
  resubmit,
  submitLabel,
  send,
  onDone,
  onCancel,
  onReload,
}) => {
  const current: CurrentProfile = {
    legalName: context.companyName,
    ...context.details,
  };
  const common = { submitLabel, onDone, onCancel, onReload };

  switch (kind) {
    case "profile":
      return (
        <ProfileRequestForm
          {...common}
          current={current}
          initialValues={
            resubmit?.kind === "profile"
              ? {
                  ...resubmit.data.proposed,
                  reason: resubmit.data.reason,
                  documents: resubmit.data.documents,
                }
              : { ...current, reason: "", documents: [] }
          }
          onSubmit={(values) => send({ kind: "profile", values }, current)}
        />
      );

    case "address": {
      const addressId =
        resubmit?.kind === "address" ? resubmit.data.addressId : targetId;
      const editing =
        workspace.addresses.find((address) => address.id === addressId) ?? null;
      const hasRegistered = workspace.addresses.some(
        (address) => address.usage === "registered",
      );
      return (
        <AddressRequestForm
          {...common}
          addresses={workspace.addresses}
          editing={editing}
          initialValues={
            resubmit?.kind === "address"
              ? { ...resubmit.data.proposed, reason: resubmit.data.reason }
              : editing
                ? {
                    label: editing.label,
                    usage: editing.usage,
                    address: editing.address,
                    city: editing.city,
                    postalCode: editing.postalCode,
                    country: editing.country,
                    reason: "",
                  }
                : {
                    label: "",
                    usage: hasRegistered ? "dispatch" : "registered",
                    address: "",
                    city: "",
                    postalCode: "",
                    country:
                      context.country === NOT_PROVIDED ? "" : context.country,
                    reason: "",
                  }
          }
          onSubmit={(values) =>
            send(
              { kind: "address", addressId: editing?.id ?? null, values },
              current,
            )
          }
        />
      );
    }

    case "bank": {
      const accountId =
        resubmit?.kind === "bank" ? resubmit.data.accountId : targetId;
      const active = workspace.bankAccounts.filter(
        (account) => account.status === "active",
      );
      const replacing =
        active.find((account) => account.id === accountId) ?? null;
      const primary = active.find((account) => account.isPrimary) ?? null;
      const replacedGone =
        resubmit?.kind === "bank" &&
        resubmit.data.accountId !== null &&
        replacing === null;
      return (
        <BankRequestForm
          {...common}
          replacedGone={replacedGone}
          accounts={workspace.bankAccounts}
          openRequests={workspace.requests}
          replacing={replacing}
          primary={primary}
          companyName={context.companyName}
          initialValues={
            resubmit?.kind === "bank"
              ? {
                  beneficiaryName: resubmit.data.beneficiaryName,
                  bankName: resubmit.data.bankName,
                  accountReference: `DEMO-${resubmit.data.accountLast4}`,
                  confirmAccountReference: "",
                  routingReference: resubmit.data.routingReference,
                  currency: resubmit.data.currency,
                  reason: resubmit.data.reason,
                  documents: resubmit.data.documents,
                  acknowledged: false,
                  makePrimary: resubmit.data.makePrimary,
                }
              : {
                  beneficiaryName: context.companyName,
                  bankName: "",
                  accountReference: "",
                  confirmAccountReference: "",
                  routingReference: "",
                  currency:
                    replacing?.currency ??
                    primary?.currency ??
                    context.details.currency,
                  reason: "",
                  documents: [],
                  acknowledged: false,
                  makePrimary: false,
                }
          }
          onSubmit={(values) =>
            send(
              { kind: "bank", accountId: replacing?.id ?? null, values },
              current,
            )
          }
        />
      );
    }

    case "invite":
      return (
        <InviteMemberForm
          {...common}
          companyName={context.companyName}
          members={workspace.members}
          pendingInvites={workspace.requests.filter(
            (request) => request.kind === "invite" && isOpenRequest(request),
          )}
          initialValues={{
            name: "",
            email: "",
            role: "Catalogue manager",
            message: "",
          }}
          onSubmit={(values) => send({ kind: "invite", values }, current)}
        />
      );
  }
};

export default RequestKindForm;
