import { downloadTemplate } from "@/components/modal/catalogueModal/utils";
import Modal from "@/components/modal/Modal";
import ModalFooterActions from "@/components/modal/ModalFooterActions";
import ModalLayout from "@/components/modal/ModalLayout";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  ArrowRightIcon,
  DownloadIcon,
  UploadIcon,
} from "@/components/ui/icons";
import { MAX_UPLOAD_SIZE } from "@/constants/file";
import { catalogueService } from "@/features/catalogue/catalogue.service";
import { useState, type FC } from "react";

interface BulkUploadModalProps {
  onClose: () => void;
  onImported?: () => void;
}

const BulkUploadModal: FC<BulkUploadModalProps> = ({ onClose, onImported }) => {
  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<"upload" | "preview">("upload");
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFileChange = (selected?: File) => {
    setFileError("");
    setError("");

    if (!selected) {
      setFile(null);
      return;
    }

    const extension = selected.name.split(".").pop()?.toLowerCase();
    if (extension !== "csv" && extension !== "xlsx") {
      setFile(null);
      setFileError("Choose a CSV or XLSX file.");
      return;
    }

    if (selected.size === 0 || selected.size > MAX_UPLOAD_SIZE) {
      setFile(null);
      setFileError(
        selected.size === 0
          ? "The selected file is empty."
          : "Choose a file smaller than 10 MB.",
      );
      return;
    }

    setFile(selected);
  };

  const handleImport = async () => {
    if (busy) return;

    setBusy(true);
    setError("");
    try {
      await catalogueService.importCatalogueSample();
      onImported?.();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The sample listing could not be imported. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      ariaLabel={
        stage === "upload" ? "Bulk catalogue upload" : "Sample import preview"
      }
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
    >
      <ModalLayout
        title={
          stage === "upload" ? "Bulk catalogue upload" : "Sample import preview"
        }
        eyebrow="Supplier workspace"
        size="lg"
        onClose={() => {
          if (!busy) onClose();
        }}
        footer={
          stage === "upload" ? (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "cancel",
                  type: "button",
                  variant: "secondary",
                  label: "Cancel",
                  disabled: busy,
                  onClick: onClose,
                },
                {
                  id: "preview",
                  type: "button",
                  label: "Preview sample rows",
                  icon: <ArrowRightIcon className="size-4" />,
                  disabled: !file || busy,
                  onClick: () => {
                    setError("");
                    setStage("preview");
                  },
                },
              ]}
            />
          ) : (
            <ModalFooterActions
              alignment="right"
              actions={[
                {
                  id: "back",
                  type: "button",
                  variant: "secondary",
                  label: "Back",
                  disabled: busy,
                  onClick: () => {
                    setError("");
                    setStage("upload");
                  },
                },
                {
                  id: "import",
                  type: "button",
                  label: "Import 1 valid row",
                  disabled: busy,
                  loading: busy,
                  onClick: handleImport,
                },
              ]}
            />
          )
        }
      >
        {stage === "upload" ? (
          <div className="space-y-5">
            <p className="text-sm text-secondary-text">
              Upload a structured catalogue using the supplier template.
            </p>

            <Button
              type="button"
              variant="secondary"
              onClick={downloadTemplate}
            >
              <DownloadIcon className="size-4" />
              Download CSV template
            </Button>

            <div className="rounded-lg border border-dashed border-border bg-background px-5 py-6 text-center">
              <UploadIcon className="mx-auto mb-2 size-6 text-secondary-text" />
              <label
                htmlFor="catalogue-bulk-file"
                className="block text-sm text-secondary-text"
              >
                Catalogue CSV or XLSX preview
              </label>
              <p className="mt-2 text-sm text-secondary-text">
                CSV or XLSX · maximum 10 MB
              </p>
              <input
                id="catalogue-bulk-file"
                type="file"
                accept=".csv,.xlsx"
                disabled={busy}
                onChange={(event) =>
                  handleFileChange(event.currentTarget.files?.[0])
                }
                className="mx-auto mt-3 block w-full max-w-72 overflow-hidden rounded-md border border-border bg-input text-xs text-foreground file:mr-2 file:border-0 file:bg-primary file:px-3 file:py-2 file:text-xs file:font-medium file:text-primary-foreground"
              />
              {file && (
                <p className="mt-2 break-all text-xs text-secondary-text">
                  Selected: {file.name}
                </p>
              )}
              {fileError && (
                <p role="alert" className="mt-2 text-xs text-danger">
                  {fileError}
                </p>
              )}
            </div>
            <p className="text-sm text-secondary-text">
              This demo validates two fixed sample rows. The selected file is
              not imported.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="font-semibold text-foreground">2 sample rows</h3>
              <Badge tone="warning" dot>
                1 valid · 1 needs correction
              </Badge>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 wrap-break-word text-sm font-medium">
                DEMO-CABLE-01 · Battery cable set
              </p>
              <Badge tone="success" dot>
                Valid
              </Badge>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 wrap-break-word text-sm font-medium">
                Missing SKU · Connector set
              </p>
              <span className="text-sm text-warning-foreground">
                Supplier SKU is required
              </span>
            </div>

            <p className="text-sm text-secondary-text">
              Only the valid sample row will be added as a draft.
            </p>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}
          </div>
        )}
      </ModalLayout>
    </Modal>
  );
};

export default BulkUploadModal;
