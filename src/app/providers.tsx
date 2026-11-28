import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/theme/ThemeProvider";
import { AuthProvider } from "@/context/auth/AuthProvider";
import PurchaseOrderModalProvider from "@/context/purchase-order/PurchaseOrderModalProvider";
import RfqModalProvider from "@/context/rfq/RfqModalProvider";
import InvoiceModalProvider from "@/context/invoice/InvoiceModalProvider";
import SupportTicketModalProvider from "@/context/support-ticket/SupportTicketModalProvider";
import ReturnCaseModalProvider from "@/context/return-case/ReturnCaseModalProvider";
import CatalogueModalProvider from "@/context/catalogue/CatalogueModalProvider";
import ShipmentModalProvider from "@/context/shipment/ShipmentModalProvider";
import ServiceMilestoneModalProvider from "@/context/service-milestone/ServiceMilestoneModalProvider";
import BusinessSettingsModalProvider from "@/context/business-settings/BusinessSettingsModalProvider";
import NotificationsProvider from "@/context/notifications/NotificationsProvider";

export const Providers = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <AuthProvider>
      <NotificationsProvider>
        <BusinessSettingsModalProvider>
          <ServiceMilestoneModalProvider>
            <SupportTicketModalProvider>
              <ShipmentModalProvider>
                <CatalogueModalProvider>
                  <ReturnCaseModalProvider>
                    <InvoiceModalProvider>
                      <PurchaseOrderModalProvider>
                        <RfqModalProvider>{children}</RfqModalProvider>
                      </PurchaseOrderModalProvider>
                    </InvoiceModalProvider>
                  </ReturnCaseModalProvider>
                </CatalogueModalProvider>
              </ShipmentModalProvider>
            </SupportTicketModalProvider>
          </ServiceMilestoneModalProvider>
        </BusinessSettingsModalProvider>
      </NotificationsProvider>
    </AuthProvider>
  </ThemeProvider>
);
