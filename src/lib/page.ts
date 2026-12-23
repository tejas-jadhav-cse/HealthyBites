import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n";
import { getContent } from "./cms";

/** What every page needs, from its `[lang]` param. */
export async function loadPage(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { locale: lang, t: getDictionary(lang), content: await getContent() };
}
