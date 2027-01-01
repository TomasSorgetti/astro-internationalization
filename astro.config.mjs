// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { cspHashes } from "./src/csp.mjs";

// https://astro.build/config
export default defineConfig({
  // Without SITE_URL, absolute URLs and the sitemap are omitted. .env files are not read here.
  site: process.env.SITE_URL || undefined,
  // With "always", dev and preview answer URLs without a final slash with Astro's own 404, not src/pages/404.astro
  trailingSlash: "ignore",
  compressHTML: true,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  build: {
    // "auto" follows vite's assetsInlineLimit
    inlineStylesheets: "auto",
    // Astro hashes the file names in this folder; public/_headers caches it as immutable
    assets: "_astro",
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", es: "es" },
      },
      filter: (page) => {
        const { pathname } = new URL(page);
        // Must match notFoundSlugs in src/i18n/ui.ts
        return pathname !== "/" && !/\/(no-encontrado|not-found)\/?$/.test(pathname);
      },
    }),
    cspHashes,
  ],
  vite: {
    plugins: [tailwindcss()],
    // Keeps processed scripts and styles in files, which the CSP allows
    build: { assetsInlineLimit: 0 },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["es", "en"],
    routing: {
      prefixDefaultLocale: true,
      // src/pages/index.astro does its own language-aware redirect
      redirectToDefaultLocale: false,
    },
  },
});
