import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/theme/ThemeProvider";
import { AuthProvider } from "@/context/auth/AuthProvider";
import CatalogueModalProvider from "@/context/catalogue/CatalogueModalProvider";
import ServiceMilestoneModalProvider from "@/context/service-milestone/ServiceMilestoneModalProvider";
import NotificationsProvider from "@/context/notifications/NotificationsProvider";
import Toaster from "@/components/toast/Toaster";

export const Providers = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <AuthProvider>
      <NotificationsProvider>
        <ServiceMilestoneModalProvider>
          <CatalogueModalProvider>{children}</CatalogueModalProvider>
        </ServiceMilestoneModalProvider>
      </NotificationsProvider>
    </AuthProvider>
    <Toaster />
  </ThemeProvider>
);
