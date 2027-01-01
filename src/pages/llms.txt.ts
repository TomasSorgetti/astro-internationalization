import type { APIRoute } from "astro";
import { defaultLang, languages, locales } from "../i18n/ui";
import { useTranslations } from "../i18n/utils";

export const GET: APIRoute = ({ site }) => {
  const t = useTranslations(defaultLang);
  const homeUrl = (code: string) => site && new URL(`/${code}/`, site).href;

  const lines = [
    `# ${t("site.name")}`,
    "",
    `> ${t("site.description")}`,
    "",
    `## ${t("llms.languages")}`,
    "",
    ...locales.map((code) => {
      const url = homeUrl(code);
      const name = url ? `[${languages[code]}](${url})` : languages[code];
      return `- ${name} (${code})`;
    }),
  ];

  if (site) {
    lines.push(
      "",
      `## ${t("llms.pages")}`,
      "",
      ...locales.map((code) => {
        const page = useTranslations(code);
        return `- [${page("home.title")}](${homeUrl(code)}): ${page("home.description")}`;
      }),
    );
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
