import { describe, expect, it } from "vitest";
import {
  getLangFromUrl,
  getPathWithoutLang,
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
