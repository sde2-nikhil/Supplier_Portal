import { Providers } from "@/app/providers";
import { router } from "@/app/router";
import { ErrorBoundary } from "@/features/extra/ErrorBoundary";
import { RouterProvider } from "react-router-dom";

export default function App() {
  return (
    <ErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </ErrorBoundary>
  );
}
