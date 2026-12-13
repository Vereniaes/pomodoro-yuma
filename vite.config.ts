// Todo:
// -> configure vite build, dev server, and HTML site-URL metadata injection
//     -> enable react and tailwind v4 plugins
//     -> split heavy three and framer-motion vendor chunks
//     -> inject VITE_SITE_URL (defaults to Firebase Hosting domain) into index.html

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const DEFAULT_SITE_URL = "https://pomodoro-yuma.web.app";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "inject-site-url",
        transformIndexHtml(html) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
      },
    ],
    worker: {
      format: "es",
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            three: ["three"],
            motion: ["framer-motion"],
          },
        },
      },
    },
  };
});
