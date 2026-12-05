import ConfirmDialog from "@/components/modal/common/ConfirmDialog";
import Button from "@/components/ui/Button";
import {
  AlertIcon,
  DownloadIcon,
  LogoutIcon,
  TrashIcon,
} from "@/components/ui/icons";
import TextField from "@/components/ui/TextField";
import SettingsCard, {
  SettingRow,
} from "@/features/user-profile/components/SettingsCard";
import {
  CLOSE_CONFIRM_WORD,
  SECTION_BY_ID,
} from "@/features/user-profile/constants";
import type { UserProfile } from "@/features/user-profile/types";
import { formatDateTimePreview } from "@/features/user-profile/utils";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { useState, type FC } from "react";

interface AccountManagementSectionProps {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => boolean;
  onDownload: () => void;
  onSignOut: () => void;
}

const AccountManagementSection: FC<AccountManagementSectionProps> = ({
  profile,
  onUpdate,
  onDownload,
  onSignOut,
}) => {
  const { status, report, show } = useSaveStatus();
  const [dialog, setDialog] = useState<"signout" | "close" | null>(null);
  const [confirmText, setConfirmText] = useState("");

  const closeDialog = () => {
    setDialog(null);
    setConfirmText("");
  };

  const canClose = confirmText.trim().toUpperCase() === CLOSE_CONFIRM_WORD;

  return (
    <SettingsCard
      section={SECTION_BY_ID.account}
      description="Export your data, sign out or close your account."
      status={status}
      tone="danger"
    >
      <div className="divide-y divide-border">
        <SettingRow
          title="Download your data"
          description="A JSON copy of your profile, preferences and business access."
          control={
            <Button
              variant="secondary"
              className="h-9 px-3"
              onClick={() => {
                try {
                  onDownload();
                  show("success", "Download started");
                } catch {
                  show("error", "Download failed. Try again.");
                }
              }}
            >
              <DownloadIcon className="size-4" />
              Download
            </Button>
          }
        />

        <SettingRow
          title="Sign out"
          description="Sign out of the portal on this device."
          control={
            <Button
              variant="secondary"
              className="h-9 px-3"
              onClick={() => setDialog("signout")}
            >
              <LogoutIcon className="size-4" />
              Sign out
            </Button>
          }
        />

        <div className="pt-4">
          {profile.closureRequestedAt ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-xl border border-caution-border bg-caution-surface p-4 text-caution-foreground sm:flex-row sm:items-center sm:justify-between motion-safe:animate-fade-in"
            >
              <div className="flex gap-3">
                <AlertIcon className="mt-0.5 size-5 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold">Account closure requested</p>
                  <p className="mt-0.5">
                    Requested on{" "}
                    {formatDateTimePreview(
                      new Date(profile.closureRequestedAt),
                      profile,
                    )}
                    . ARB will contact you within 5 business days.
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                className="h-9 shrink-0 px-3"
                onClick={() =>
                  report(
                    onUpdate({ closureRequestedAt: null }),
                    "Closure request cancelled",
                  )
                }
              >
                Cancel request
              </Button>
            </div>
          ) : (
            <SettingRow
              title="Close account"
              description="Ask ARB to close your account. Open orders and invoices must be settled first."
              control={
                <Button
                  variant="secondary"
                  className="h-9 border-danger-border px-3 text-danger hover:border-danger hover:bg-danger hover:text-white"
                  onClick={() => setDialog("close")}
                >
                  <TrashIcon className="size-4" />
                  Request closure
                </Button>
              }
            />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "signout"}
        title="Sign out?"
        description="You’ll need a new one-time code to sign in again."
        confirmLabel="Sign out"
        onCancel={closeDialog}
        onConfirm={() => {
          closeDialog();
          onSignOut();
        }}
      />

      <ConfirmDialog
        open={dialog === "close"}
        title="Request account closure?"
        description="ARB reviews every request. You can cancel it until it is processed."
        confirmLabel="Request closure"
        tone="danger"
        confirmDisabled={!canClose}
        onCancel={closeDialog}
        onConfirm={() => {
          if (!canClose) return;
          closeDialog();
          report(
            onUpdate({ closureRequestedAt: new Date().toISOString() }),
            "Closure requested",
          );
        }}
      >
        <TextField
          label={`Type ${CLOSE_CONFIRM_WORD} to confirm`}
          value={confirmText}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          onChange={(event) => setConfirmText(event.target.value)}
        />
      </ConfirmDialog>
    </SettingsCard>
  );
};

export default AccountManagementSection;
