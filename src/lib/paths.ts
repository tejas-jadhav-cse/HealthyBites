import type { Locale } from "@/content/types";
import { locales } from "@/i18n";

/**
 * "/en/menu", "/menu" and "/mr/menu" all become "/menu". English pages are served
 * by a rewrite, so the server sees "/en/menu" where the browser sees "/menu".
 */
export function barePath(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  const path = locales.includes(first as Locale) ? `/${rest.join("/")}` : pathname;
  return path.length > 1 ? path.replace(/\/$/, "") : "/";
}
