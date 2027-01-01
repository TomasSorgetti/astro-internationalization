import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import Home from "../src/pages/[lang]/index.astro";

describe("home page", () => {
  it.each([
    ["es", "Internacionalización de sitios web con Astro"],
    ["en", "Internationalization of websites with Astro"],
  ])("renders in %s", async (lang, title) => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Home, {
      request: new Request(`http://localhost/${lang}/`),
      params: { lang },
    });

    // Astro may append source annotations to the tags outside a build
    expect(html).toMatch(new RegExp(`<html lang="${lang}"[\\s>]`));
    expect(html).toMatch(new RegExp(`<h1[^>]*>\\s*${title}\\s*</h1>`));
  });
});
