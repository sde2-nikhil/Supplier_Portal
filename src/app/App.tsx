import { Providers } from "@/app/providers";
import { router } from "@/app/router";
import { RouterProvider } from "react-router-dom";

export default function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}
