import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "@/app/App";

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  // reloadOnce();
});

// purgeExpired();

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found in index.html");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
