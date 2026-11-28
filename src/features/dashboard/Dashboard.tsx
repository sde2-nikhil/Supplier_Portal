import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import ActivityTimeline from "@/features/dashboard/components/ActivityTimeline";
import AttentionList from "@/features/dashboard/components/AttentionList";
import DashboardError from "@/features/dashboard/components/DashboardError";
import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import DashboardSkeleton from "@/features/dashboard/components/skeleton/DashboardSkeleton";
import ProfileBanner from "@/features/dashboard/components/ProfileBanner";
import RecentOrders from "@/features/dashboard/components/RecentOrders";
import StatCards from "@/features/dashboard/components/StatCards";
import { useAuth } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import { type FC } from "react";
import HelpBanner from "@/components/common/HelpBanner";
import type { AttentionItem } from "@/features/dashboard/types";
import { usePurchaseOrderModal } from "@/hooks/usePurchaseOrderModal";
import { rfqService } from "@/features/rfq/rfq.service";
import { useRfqModal } from "@/hooks/useRfqModal";
import { useNavigate } from "react-router-dom";
import { useInvoiceModal } from "@/hooks/useInvoiceModal";
import { invoicesService } from "@/features/invoice/invoices.service";
import { PURCHASE_ORDERS_MOCK } from "@/mock/purchase-orders.mock";
import { APP_ROUTES } from "@/constants/routes";

const Dashboard: FC = () => {
  const { session } = useAuth();
  const { state, retry } = useDashboard();
  const { openPurchaseOrder } = usePurchaseOrderModal();
  const { openRfq } = useRfqModal();
  const { openInvoiceModal } = useInvoiceModal();
  const navigate = useNavigate();

  if (!session) return null;

  const handleAttentionAction = async (item: AttentionItem) => {
    if (
      item.kind === "order" &&
      item.referenceId &&
      state.status === "success"
    ) {
      const order = state.data.orders.find(
        (candidate) => candidate.id === item.referenceId,
      );

      if (order) {
        openPurchaseOrder(order);
        return;
      }
    }

    if (item.kind === "quote" && item.referenceId) {
      try {
        const rfqs = await rfqService.getRfqs();
        const rfq = rfqs.find((candidate) => candidate.id === item.referenceId);

        if (rfq) {
          openRfq(rfq, retry);
          return;
        }
      } catch {
        navigate(item.to);
        return;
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
    <div className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH}`}>
      <title>Overview · Supplier Portal</title>

      <DashboardHeader name={session.user.name} />
      <ProfileBanner verified={session.supplier.verified} />

      {state.status === "loading" && <DashboardSkeleton />}
      {state.status === "error" && (
        <DashboardError message={state.message} onRetry={retry} />
      )}
      {state.status === "success" && (
        <>
          <StatCards stats={state.data.stats} />
          <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
            <AttentionList
              items={state.data.attention}
              onAction={handleAttentionAction}
            />
            <ActivityTimeline items={state.data.activity} />
          </div>
          <RecentOrders
            orders={state.data.orders}
            onAction={openPurchaseOrder}
          />
          <HelpBanner />
        </>
      )}
    </div>
  );
};

export default Dashboard;
