import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { createHash } from "node:crypto";
import path from "path";

const contentSecurityPolicy = (apiUrl: string): Plugin => ({
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      const scriptHashes = [
        ...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi),
      ].map(
        ([, code]) =>
          `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
      );

      let apiOrigin = "";
      try {
        apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
      } catch {
        /* invalid VITE_API_URL: keep 'self' only */
      }

      const policy = [
        "default-src 'self'",
        `script-src 'self' ${scriptHashes.join(" ")}`.trim(),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "media-src 'self' blob: https:",
        "font-src 'self' data:",
        `connect-src 'self' ${apiOrigin}`.trim(),
        "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
      ].join("; ");

      const tags =
        `<meta http-equiv="Content-Security-Policy" content="${policy}" />` +
        `<meta name="referrer" content="strict-origin-when-cross-origin" />`;

      // Right after <meta charset>, so the charset stays first in <head>.
      return /<meta charset[^>]*>/i.test(html)
        ? html.replace(/<meta charset[^>]*>/i, (charset) => charset + tags)
        : html.replace(/<head>/i, (head) => head + tags);
    },
  },
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(env.VITE_API_URL)],
    server: {
      host: "0.0.0.0",
      port: 5173,
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
  };
});
