import { describe, expect, it } from "vitest";
import {
  getLangFromUrl,
  getNotFoundLang,
  getNotFoundRedirect,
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
});

describe("getNotFoundRedirect", () => {
  it("puts the language in front of a path without one", () => {
    expect(getNotFoundRedirect(url("/asdasd"), "es")).toBe("/es/asdasd");
    expect(getNotFoundRedirect(url("/asdasd"), "en")).toBe("/en/asdasd");
  });

  it("does not redirect a path that has a language", () => {
    expect(getNotFoundRedirect(url("/es/asdasd"), "es")).toBeNull();
    expect(getNotFoundRedirect(url("/en/asdasd"), "es")).toBeNull();
  });

  it("keeps the query and the hash", () => {
    expect(getNotFoundRedirect(url("/a/b?x=1#y"), "es")).toBe("/es/a/b?x=1#y");
  });

  it("compares the whole first segment", () => {
    expect(getNotFoundRedirect(url("/estudio"), "es")).toBe("/es/estudio");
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
