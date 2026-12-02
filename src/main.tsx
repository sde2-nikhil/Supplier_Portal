import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "@/app/App";
import { i18nReady } from "@/i18n";

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  // reloadOnce();
});

// purgeExpired();

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found in index.html");

i18nReady
  .catch(() => {})
  .finally(() => {
    createRoot(container).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
