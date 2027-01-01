import { describe, expect, it } from "vitest";
import {
  getLangFromUrl,
  getNotFoundLang,
  getNotFoundPath,
  getPathInLang,
  getPathWithoutLang,
  getPreferredLang,
  useTranslatedPath,
  useTranslations,
  type UIKeys,
} from "../src/i18n/utils";

const url = (path: string) => new URL(path, "http://localhost");

describe("getLangFromUrl", () => {
  it("returns the language in the first path segment", () => {
    expect(getLangFromUrl(url("/es/about"))).toBe("es");
    expect(getLangFromUrl(url("/en/"))).toBe("en");
  });

  it("falls back to en when the first segment is not a language", () => {
    expect(getLangFromUrl(url("/"))).toBe("en");
    expect(getLangFromUrl(url("/about"))).toBe("en");
    expect(getLangFromUrl(url("/fr/about"))).toBe("en");
    expect(getLangFromUrl(url("/about/es"))).toBe("en");
  });
});

describe("getPathWithoutLang", () => {
  it("removes the language segment", () => {
    expect(getPathWithoutLang(url("/es/about"))).toBe("/about");
    expect(getPathWithoutLang(url("/en/"))).toBe("/");
    expect(getPathWithoutLang(url("/es"))).toBe("/");
  });

  it("keeps a path without a language", () => {
    expect(getPathWithoutLang(url("/about"))).toBe("/about");
  });
});

describe("getPreferredLang", () => {
  it("prefers the saved language", () => {
    expect(getPreferredLang("es", "en-US")).toBe("es");
  });

  it("uses the browser language without a supported saved one", () => {
    expect(getPreferredLang(null, "es-AR")).toBe("es");
    expect(getPreferredLang("fr", "es")).toBe("es");
  });

  it("falls back to en", () => {
    expect(getPreferredLang(null, "fr-FR")).toBe("en");
    expect(getPreferredLang("toString", "")).toBe("en");
  });
});

describe("getNotFoundLang", () => {
  it("prefers the language in the path", () => {
    expect(getNotFoundLang("/es/x", "en", "en-US")).toBe("es");
    expect(getNotFoundLang("/en/x", "es", "es-AR")).toBe("en");
  });

  it("uses the preferred language without one in the path", () => {
    expect(getNotFoundLang("/x", "es", "en-US")).toBe("es");
    expect(getNotFoundLang("/toString", null, "es-AR")).toBe("es");
  });

  it("falls back to en when nothing matches", () => {
    expect(getNotFoundLang("/x", null, "fr-FR")).toBe("en");
  });
});

describe("getNotFoundPath", () => {
  it("returns the not-found page of each language", () => {
    expect(getNotFoundPath("es")).toBe("/es/no-encontrado/");
    expect(getNotFoundPath("en")).toBe("/en/not-found/");
  });
});

describe("useTranslations", () => {
  it("translates dotted keys", () => {
    expect(useTranslations("es")("nav.home")).toBe("Inicio");
    expect(useTranslations("en")("nav.home")).toBe("Home");
  });

  it("returns the key when there is no translation", () => {
    const t = useTranslations("es");
    expect(t("nav.missing" as UIKeys)).toBe("nav.missing");
    expect(t("nav" as UIKeys)).toBe("nav");
  });
});

describe("useTranslatedPath", () => {
  const translatePath = useTranslatedPath("es");

  it("prefixes the language, with or without a leading slash", () => {
    expect(translatePath("/about")).toBe("/es/about");
    expect(translatePath("about")).toBe("/es/about");
  });

  it("accepts another language", () => {
    expect(translatePath("/about", "en")).toBe("/en/about");
  });
});

describe("getPathInLang", () => {
  it("uses the not-found page name of the target language", () => {
    expect(getPathInLang(url("/es/no-encontrado/"), "en")).toBe(
      "/en/not-found/",
    );
    expect(getPathInLang(url("/en/not-found/"), "es")).toBe(
      "/es/no-encontrado/",
    );
    expect(getPathInLang(url("/es/no-encontrado/"), "es")).toBe(
      "/es/no-encontrado/",
    );
  });

  it("only swaps the language in other paths", () => {
    expect(getPathInLang(url("/es/about/"), "en")).toBe("/en/about/");
    expect(getPathInLang(url("/es/"), "en")).toBe("/en/");
  });
});
