// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // Without SITE_URL, absolute URLs and the sitemap are omitted. .env files are not read here.
  site: process.env.SITE_URL || undefined,
  trailingSlash: "always",
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", es: "es" },
      },
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname !== "/" && !/\/404\/?$/.test(pathname);
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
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
