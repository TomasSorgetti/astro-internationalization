import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import NotFound from "../src/pages/404.astro";

describe("404 page", () => {
  it("includes every language with its home link", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(NotFound);

    expect(html).toContain("Página no encontrada");
    expect(html).toContain("Page not found");
    expect(html).toMatch(/href="\/es\/"/);
    expect(html).toMatch(/href="\/en\/"/);
  });
});
