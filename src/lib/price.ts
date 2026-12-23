import type { Flavour, Format, Price } from "@/content/types";

const RICH = new Set(["malai", "afgani", "irani", "khalifa"]);

/** The flavours the board offers in one format, in board order. */
export const flavoursIn = (format: Format, flavours: Flavour[]) =>
  flavours.filter((flavour) => !format.without.includes(flavour.slug));

/** Price row for one flavour in one format, or `null` when the board price is unknown. */
export function priceFor(format: Format, flavour: Flavour): Price | null {
  if (!format.prices) return null;
  if (flavour.slug === "cheese") return format.prices.cheese;
  if (RICH.has(flavour.slug)) return format.prices.rich;
  return format.prices.default;
}
