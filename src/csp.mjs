import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";

// JSON-LD is a data block: it is never executed, so it needs no hash
const inlineScript =
  /<script(?![^>]*\s(?:src=|type="application\/ld\+json"))[^>]*>([\s\S]*?)<\/script>/g;

export function inlineScriptHashes(html) {
  return [...html.matchAll(inlineScript)].map(([, code]) => {
    // Browsers hash the script after normalizing line endings to LF
    const digest = createHash("sha256")
      .update(code.replace(/\r\n?/g, "\n"))
      .digest("base64");
    return `'sha256-${digest}'`;
  });
}

export function addScriptHashes(policy, hashes) {
  return policy.replace(
    "script-src 'self'",
    ["script-src 'self'", ...new Set(hashes)].join(" "),
  );
}

export const cspHashes = {
  name: "csp-hashes",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const files = await readdir(dir, { recursive: true });
      const hashes = await Promise.all(
        files
          .filter((file) => file.endsWith(".html"))
          .map(async (file) =>
            inlineScriptHashes(await readFile(new URL(file, dir), "utf8")),
          ),
      );
      const headersUrl = new URL("_headers", dir);
      const headers = await readFile(headersUrl, "utf8");
      await writeFile(headersUrl, addScriptHashes(headers, hashes.flat()));
    },
  },
};
