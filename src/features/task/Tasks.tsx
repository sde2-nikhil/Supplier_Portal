import PageHeader from "@/components/common/PageHeader";
import ErrorState from "@/components/common/ErrorState";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import TasksSkeleton from "@/features/task/components/TasksSkeleton";
import TaskList from "@/features/task/components/TaskList";
import { tasksService } from "@/features/task/tasks.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { cn } from "@/utils/cn";
import { type FC } from "react";
import { ClipboardIcon } from "@/components/ui/icons";
import EmptyState from "@/components/common/EmptyState";
import type { TaskItem } from "@/features/task/types";
import { usePurchaseOrderModal } from "@/hooks/usePurchaseOrderModal";
import { useDashboard } from "@/hooks/useDashboard";
import { useNavigate } from "react-router-dom";
import { useRfqModal } from "@/hooks/useRfqModal";
import { rfqService } from "@/features/rfq/rfq.service";
import { invoicesService } from "@/features/invoice/invoices.service";
import { PURCHASE_ORDERS_MOCK } from "@/mock/purchase-orders.mock";
import { APP_ROUTES } from "@/constants/routes";
import { useInvoiceModal } from "@/hooks/useInvoiceModal";

const ERROR_MESSAGE =
  "We couldn't load your tasks. Check your connection and try again.";

const Tasks: FC = () => {
  const { state, retry } = useAsyncData(tasksService.getTasks, ERROR_MESSAGE);
  const { state: dashboardState } = useDashboard();
  const { openPurchaseOrder } = usePurchaseOrderModal();
  const { openRfq } = useRfqModal();
  const { openInvoiceModal } = useInvoiceModal();
  const navigate = useNavigate();

  const handleAttentionAction = async (item: TaskItem) => {
    if (item.kind === "quote" && item.referenceId) {
      try {
        const rfqs = await rfqService.getRfqs();
        const rfq = rfqs.find((candidate) => candidate.id === item.referenceId);

        if (rfq) {
          openRfq(rfq);
          return;
        }
      } catch {
        navigate(item.to);
        return;
      }
    }

    if (item.kind === "order" && item.referenceId) {
      if (dashboardState.status === "success") {
        const order = dashboardState.data.orders.find(
          (candidate) => candidate.id === item.referenceId,
        );

        if (order) {
          openPurchaseOrder(order);
          return;
        }
      }
    }

    if (item.kind === "invoice" && item.referenceId) {
      try {
        const invoicePage = await invoicesService.getInvoicePage();
        const invoice = invoicePage.invoices.find(
          (candidate) =>
            candidate.id === item.referenceId ||
            candidate.supplierInvoiceNumber === item.referenceId,
        );

        if (!invoice) {
          navigate(item.to);
          return;
        }

        openInvoiceModal({
          mode: "details",
          invoice,
          invoices: invoicePage.invoices,
          purchaseOrders: PURCHASE_ORDERS_MOCK,
          onCreate: async (input) => {
            await invoicesService.submitInvoice(input);
            retry();
          },
          onUpdate: async (invoiceId, input) => {
            await invoicesService.updateInvoiceDocument(invoiceId, input);
            retry();
          },
          onViewStatement: () => navigate(APP_ROUTES.accountStatement),
        });
        return;
      } catch {
        navigate(item.to);
        return;
      }
    }

    navigate(item.to);
  };

  return (
    <div className={cn("mx-auto space-y-6", PAGE_MAX_WIDTH)}>
      <title>My tasks · Supplier Portal</title>

      <PageHeader
        eyebrow="Your workspace"
        title="My tasks"
        description="A clear view of everything waiting for your action."
      />

      {state.status === "loading" && <TasksSkeleton />}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={retry} />
      )}
      {state.status === "success" &&
        (state.data.length === 0 ? (
          <EmptyState
            icon={ClipboardIcon}
            title="No tasks found"
            description="You're all caught up. There are no tasks waiting for your action."
          />
        ) : (
          <TaskList tasks={state.data} onAction={handleAttentionAction} />
        ))}
    </div>
  );
};

export default Tasks;
