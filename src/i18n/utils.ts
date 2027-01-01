import { ui, defaultLang, languages, locales, notFoundSlugs } from "./ui";

export type Lang = keyof typeof ui;

function isLang(code: string | null): code is Lang {
  return code !== null && Object.keys(languages).includes(code);
}

export function getPreferredLang(
  savedLang: string | null,
  browserLang: string,
): Lang {
  if (isLang(savedLang)) return savedLang;
  const code = browserLang.split("-")[0];
  return isLang(code) ? code : defaultLang;
}

export function getNotFoundLang(
  pathname: string,
  savedLang: string | null,
  browserLang: string,
): Lang {
  const [, first] = pathname.split("/");
  return isLang(first) ? first : getPreferredLang(savedLang, browserLang);
}

export function getNotFoundPath(lang: Lang) {
  return `/${lang}/${notFoundSlugs[lang]}/`;
}

type FlatKeys<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : FlatKeys<T[K], `${P}${K}.`>;
}[keyof T & string];

export type UIKeys = FlatKeys<(typeof ui)[typeof defaultLang]>;

export function getLangFromUrl(url: URL) {
  const [, lang] = url.pathname.split("/");
  if (locales.includes(lang as (typeof locales)[number]))
    return lang as keyof typeof ui;
  return defaultLang;
}

export function getPathWithoutLang(url: URL) {
  const [, first, ...rest] = url.pathname.split("/");
  if (locales.includes(first as (typeof locales)[number]))
    return `/${rest.join("/")}`;
  return url.pathname;
}

export function useTranslations(lang: keyof typeof ui) {
  return function t(key: UIKeys) {
    const keys = key.split(".");
    let translation: any = ui[lang];
    let fallback: any = ui[defaultLang];

    for (const k of keys) {
      translation = translation?.[k];
      fallback = fallback?.[k];
    }

    if (typeof translation === "string") return translation;
    if (typeof fallback === "string") return fallback;
    return key;
  };
}

export function useTranslatedPath(lang: keyof typeof ui) {
  return function translatePath(path: string, l: string = lang) {
    return `/${l}${path.startsWith("/") ? path : "/" + path}`;
  };
}

export function getPathInLang(url: URL, lang: Lang) {
  const [, , slug] = url.pathname.split("/");
  // The not-found page has a different name in each language
  if (slug === notFoundSlugs[getLangFromUrl(url)]) return getNotFoundPath(lang);
  return useTranslatedPath(lang)(getPathWithoutLang(url));
}
