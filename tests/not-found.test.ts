import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import NotFound from "../src/pages/404.astro";
import LocalizedNotFound from "../src/pages/[lang]/[notFound].astro";

describe("404 page", () => {
  it("only shows the notice for visitors without JavaScript", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(NotFound);

    expect(html).toContain("Page not found.");
    expect(html).toMatch(/href="\/en\/"/);
    expect(html).not.toContain("Página no encontrada");
  });
});

describe("localized not-found page", () => {
  it.each([
    [
      "/es/no-encontrado/",
      "es",
      "Página no encontrada",
      "La página que buscás no existe o cambió de lugar.",
      "Volver al inicio",
    ],
    [
      "/en/not-found/",
      "en",
      "Page not found",
      "The page you are looking for does not exist or has moved.",
      "Back to home",
    ],
  ])("renders %s", async (path, lang, title, message, home) => {
    const container = await AstroContainer.create();
    const notFound = path.split("/")[2];
    const html = await container.renderToString(LocalizedNotFound, {
      request: new Request(`http://localhost${path}`),
      params: { lang, notFound },
    });

    // Astro may append source annotations to the tags outside a build
    expect(html).toMatch(new RegExp(`<html lang="${lang}"[\\s>]`));
    expect(html).toMatch(new RegExp(`<h1[^>]*>\\s*${title}\\s*</h1>`));
    expect(html).toContain(message);
    expect(html).toMatch(
      new RegExp(`<a[^>]*href="/${lang}/"[^>]*>\\s*${home}\\s*</a>`),
    );
    expect(html).toMatch(/<meta name="robots" content="noindex[^"]*"/);
  });

  it.each([
    ["/es/no-encontrado/", "/en/not-found/"],
    ["/en/not-found/", "/es/no-encontrado/"],
  ])("links %s to %s", async (path, other) => {
    const container = await AstroContainer.create();
    const [, lang, notFound] = path.split("/");
    const html = await container.renderToString(LocalizedNotFound, {
      request: new Request(`http://localhost${path}`),
      params: { lang, notFound },
    });

    expect(html).toContain(`href="${other}"`);
  });
});
