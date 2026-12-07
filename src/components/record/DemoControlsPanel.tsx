import type { DemoAction } from "@/components/record/types";
import Button from "@/components/ui/Button";
import { WrenchIcon } from "@/components/ui/icons";

interface DemoControlsPanelProps<A extends string> {
  actions: readonly DemoAction<A>[];
  busyAction: A | null;
  onAction: (action: A) => void;
  title?: string;
  description?: string;
  hideDisabled?: boolean;
}

const DemoControlsPanel = <A extends string>({
  actions,
  busyAction,
  onAction,
  title = "Demo: act as the buyer",
  description = "Simulates buyer-side events so you can walk through the full flow. Not shown in production.",
  hideDisabled = false,
}: DemoControlsPanelProps<A>) => {
  const visible = hideDisabled
    ? actions.filter((action) => action.enabled)
    : actions;

  return (
    <aside
      aria-label={title}
      className="animate-fade-up rounded-2xl border border-dashed border-warning-border bg-warning-surface/40 p-4"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <WrenchIcon aria-hidden="true" className="size-4" />
        {title}
      </p>
      <p className="mt-1 text-xs text-secondary-text">{description}</p>
      {visible.length === 0 ? (
        <p className="mt-3 text-xs text-secondary-text">
          Nothing to simulate at this stage.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {visible.map((action) => (
            <Button
              key={action.id}
              variant="secondary"
              className="h-9 px-3 text-xs"
              disabled={!action.enabled || busyAction !== null}
              loading={busyAction === action.id}
              onClick={() => onAction(action.id)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </aside>
  );
};

export default DemoControlsPanel;
