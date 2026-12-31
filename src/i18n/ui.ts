import esTranslations from "./messages/es.json";
import enTranslations from "./messages/en.json";
import type { Messages } from "./types";

export const languages = {
  es: "Español",
  en: "English",
};

export const defaultLang = "en";

export const locales = Object.keys(languages) as (keyof typeof languages)[];

// Cross-check both files: Messages alone accepts extra keys from imported JSON.
export const ui = {
  es: esTranslations satisfies typeof enTranslations,
  en: enTranslations satisfies typeof esTranslations,
} as const satisfies Record<string, Messages>;
