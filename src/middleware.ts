import { defineMiddleware } from "astro:middleware";
import headersFile from "../public/_headers?raw";
import { addScriptHashes, inlineScriptHashes } from "./csp.mjs";

// The site is static: this only runs during `astro dev` and `astro build`, and
// nothing set here reaches dist/. In production the host sends the headers.
// Cache-Control depends on the path, which only the host matches
const headers = [
  ...headersFile.matchAll(/^[ \t]+([\w-]+):[ \t]*(.+?)\s*$/gm),
].filter(([, name]) => name !== "Cache-Control");

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  const isHtml = response.headers.get("content-type")?.includes("text/html");
  const hashes = isHtml
    ? inlineScriptHashes(await response.clone().text())
    : [];

  for (const [, name, value] of headers) {
    let header = value;
    if (name === "Content-Security-Policy") {
      header = addScriptHashes(value, hashes);
      // Vite injects the CSS as <style> tags in dev only
      if (import.meta.env.DEV) header += "; style-src 'self' 'unsafe-inline'";
    }
    response.headers.set(name, header);
  }

  return response;
});
