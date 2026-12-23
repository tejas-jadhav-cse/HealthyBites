import type { Locale } from "@/content/types";
import { en, type Dictionary } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";

export const locales: Locale[] = ["en", "mr", "hi"];
export const localeNames: Record<Locale, string> = { en: "English", mr: "मराठी", hi: "हिंदी" };
export const localeShort: Record<Locale, string> = { en: "EN", mr: "मर", hi: "हि" };

const dictionaries: Record<Locale, Dictionary> = { en, mr, hi };

export const isLocale = (value: string): value is Locale => locales.includes(value as Locale);
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

/** English lives at the root ("/menu"); Marathi and Hindi are prefixed ("/mr/menu"). */
export function localePath(locale: Locale, path = "/"): string {
  if (locale === "en") return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Fills "{name}" slots. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

export type { Dictionary };
