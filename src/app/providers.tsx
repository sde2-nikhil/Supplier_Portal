import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/theme/ThemeProvider";
import { AuthProvider } from "@/context/auth/AuthProvider";
import SupportTicketModalProvider from "@/context/support-ticket/SupportTicketModalProvider";
import ReturnCaseModalProvider from "@/context/return-case/ReturnCaseModalProvider";
import CatalogueModalProvider from "@/context/catalogue/CatalogueModalProvider";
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
              <CatalogueModalProvider>
                <ReturnCaseModalProvider>{children}</ReturnCaseModalProvider>
              </CatalogueModalProvider>
            </SupportTicketModalProvider>
          </ServiceMilestoneModalProvider>
        </BusinessSettingsModalProvider>
      </NotificationsProvider>
    </AuthProvider>
  </ThemeProvider>
);
