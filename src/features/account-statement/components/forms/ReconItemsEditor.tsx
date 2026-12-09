import { PlusIcon, TrashIcon } from "@/assets/icons/icons";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import IconButton from "@/components/ui/IconButton";
import SegmentedControl from "@/components/ui/SegmentedControl";
import TextField from "@/components/ui/TextField";
import {
  RECON_ITEM_KIND_OPTIONS,
  RECON_LIMITS,
} from "@/features/account-statement/constants";
import type {
  AccountTransaction,
  ReconItemErrors,
  ReconItemKind,
  ReconItemValues,
} from "@/features/account-statement/types";
import {
  emptyReconItem,
  netAmount,
  transactionLabel,
} from "@/features/account-statement/utils";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format.utils";
import { type FC } from "react";

const ENTRY_TYPES: Record<
  ReconItemKind,
  readonly AccountTransaction["type"][]
> = {
  invoice_missing: [],
  payment_not_received: ["payment"],
  debit_disputed: ["debit_note"],
  amount_mismatch: ["purchase_invoice", "payment", "debit_note"],
  other: ["purchase_invoice", "payment", "debit_note", "adjustment"],
};

const kindMeta = (kind: ReconItemKind) =>
  RECON_ITEM_KIND_OPTIONS.find((option) => option.value === kind) ??
  RECON_ITEM_KIND_OPTIONS[0];

const cleanMoney = (value: string) => value.replace(/[^\d.,]/g, "");

interface ReconItemsEditorProps {
  items: readonly ReconItemValues[];
  onChange: (items: ReconItemValues[]) => void;
  transactions: readonly AccountTransaction[];
  currency: string;
  errors: Record<string, ReconItemErrors>;
  disabled?: boolean;
}

const ReconItemsEditor: FC<ReconItemsEditorProps> = ({
  items,
  onChange,
  transactions,
  currency,
  errors,
  disabled = false,
}) => {
  const patch = (key: string, next: Partial<ReconItemValues>) =>
    onChange(
      items.map((item) => (item.key === key ? { ...item, ...next } : item)),
    );

  const changeKind = (item: ReconItemValues, kind: ReconItemKind) => {
    const meta = kindMeta(kind);
    const keepEntry =
      !!item.transactionId &&
      ENTRY_TYPES[kind].includes(
        transactions.find((entry) => entry.id === item.transactionId)?.type ??
          "adjustment",
      );
    patch(item.key, {
      kind,
      direction: meta.direction ?? item.direction,
      transactionId: keepEntry ? item.transactionId : "",
      reference: keepEntry ? item.reference : "",
    });
  };

  const pickEntry = (item: ReconItemValues, id: string) => {
    const entry = transactions.find((candidate) => candidate.id === id);
    patch(item.key, {
      transactionId: id,
      reference: entry?.reference ?? "",
      amount:
        entry && !item.amount && item.kind !== "amount_mismatch"
          ? String(Math.abs(netAmount(entry)))
          : item.amount,
    });
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-secondary-text">
          Add a line for each invoice, payment or deduction that differs.
        </p>
      )}

      <ol className="space-y-4">
        {items.map((item, index) => {
          const meta = kindMeta(item.kind);
          const lineErrors = errors[item.key] ?? {};
          const allowed = ENTRY_TYPES[item.kind];
          const entryOptions = [
            { value: "", label: "Choose an entry from ARB's statement" },
            ...transactions
              .filter((entry) => allowed.includes(entry.type))
              .map((entry) => ({
                value: entry.id,
                label: `${entry.reference} · ${transactionLabel(entry.type)} · ${formatCurrency(
                  Math.abs(netAmount(entry)),
                  currency,
                )} · ${formatDate(entry.date)}`,
              })),
          ];

          return (
            <li
              key={item.key}
              className={cn(
                "animate-fade-up rounded-xl border p-4",
                Object.values(lineErrors).some(Boolean)
                  ? "border-danger-border"
                  : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">
                  Line {index + 1}
                </p>
                <IconButton
                  icon={<TrashIcon className="size-4" />}
                  aria-label={`Remove line ${index + 1}`}
                  disabled={disabled}
                  onClick={() =>
                    onChange(items.filter((other) => other.key !== item.key))
                  }
                />
              </div>

              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 sm:col-span-2">
                  <p className="mb-1.5 text-sm font-medium text-foreground">
                    What's different?
                  </p>
                  <FilterSelect
                    label={`Line ${index + 1} type`}
                    value={item.kind}
                    onChange={(kind) => changeKind(item, kind)}
                    options={RECON_ITEM_KIND_OPTIONS}
                    isIcon={false}
                    disabled={disabled}
                  />
                  <p className="mt-1 text-xs text-secondary-text">
                    {meta.hint}
                  </p>
                </div>

                {allowed.length > 0 ? (
                  <div className="min-w-0 sm:col-span-2">
                    <p className="mb-1.5 text-sm font-medium text-foreground">
                      Entry on ARB's statement *
                    </p>
                    <FilterSelect
                      label={`Line ${index + 1} entry`}
                      value={item.transactionId}
                      onChange={(id) => pickEntry(item, id)}
                      options={entryOptions}
                      isIcon={false}
                      disabled={disabled}
                    />
                    {lineErrors.reference && (
                      <p role="alert" className="mt-1 text-xs text-danger">
                        {lineErrors.reference}
                      </p>
                    )}
                    {entryOptions.length === 1 && (
                      <p className="mt-1 text-xs text-secondary-text">
                        No matching entries in this period. Widen the period or
                        pick another type.
                      </p>
                    )}
                  </div>
                ) : (
                  <TextField
                    label="Your invoice number *"
                    value={item.reference}
                    maxLength={RECON_LIMITS.maxReference}
                    disabled={disabled}
                    placeholder="e.g. VE/26-27/097"
                    error={lineErrors.reference}
                    onChange={(event) =>
                      patch(item.key, { reference: event.target.value })
                    }
                    containerClassName="sm:col-span-2"
                  />
                )}

                <TextField
                  label={`Amount (${currency}) *`}
                  inputMode="decimal"
                  value={item.amount}
                  disabled={disabled}
                  placeholder="0.00"
                  error={lineErrors.amount}
                  onChange={(event) =>
                    patch(item.key, { amount: cleanMoney(event.target.value) })
                  }
                />

                {meta.direction === null ? (
                  <SegmentedControl
                    label="Effect on what ARB owes you"
                    value={item.direction}
                    disabled={disabled}
                    onChange={(direction) => patch(item.key, { direction })}
                    options={[
                      { value: "increase", label: "ARB owes more" },
                      { value: "decrease", label: "ARB owes less" },
                    ]}
                  />
                ) : (
                  <div className="min-w-0 text-sm">
                    <p className="mb-1.5 font-medium text-foreground">
                      Effect on what ARB owes you
                    </p>
                    <p className="flex h-11 items-center rounded-lg bg-hover px-3 text-secondary-text">
                      ARB owes you more
                    </p>
                  </div>
                )}

                <TextField
                  label="Note (optional)"
                  value={item.note}
                  maxLength={RECON_LIMITS.maxNote}
                  disabled={disabled}
                  placeholder="e.g. Delivered on GRN-2026-3318"
                  error={lineErrors.note}
                  onChange={(event) =>
                    patch(item.key, { note: event.target.value })
                  }
                  containerClassName="sm:col-span-2"
                />
              </div>
            </li>
          );
        })}
      </ol>

      <Button
        variant="secondary"
        disabled={disabled || items.length >= RECON_LIMITS.maxItems}
        onClick={() => onChange([...items, emptyReconItem()])}
      >
        <PlusIcon className="size-4" />
        Add line
      </Button>
      {items.length >= RECON_LIMITS.maxItems && (
        <p className="text-xs text-secondary-text">
          Up to {RECON_LIMITS.maxItems} lines. Attach a full ledger extract for
          anything else.
        </p>
      )}
    </div>
  );
};

export default ReconItemsEditor;
