import localFont from "next/font/local";
import type { Locale } from "@/content/types";

/* Headlines: Bowlby One. Its stand-in while loading is "Bowlby Stand-in" in globals.css. */
const bowlby = localFont({
  src: "../assets/bowlby-one.woff2",
  weight: "400",
  variable: "--font-bowlby",
  display: "swap",
  adjustFontFallback: false,
});

/* Second lines, names and prices: Anton. Not on the first screen, so it lets the headline font go first. */
const anton = localFont({
  src: "../assets/anton.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
});

/* Everything else: Satoshi. The black italic, for the ticker, only holds Latin letters. */
const satoshi = localFont({
  src: [
    { path: "../assets/satoshi.woff2", weight: "300 900", style: "normal" },
    { path: "../assets/satoshi-black-italic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

/* None of these has Devanagari letters. On /mr and /hi headlines get this wide heavy cut of Anek
   Devanagari, 86 KB; text uses the phone's own Devanagari, because the full family (710 KB) is too slow on mobile data. */
const anek = localFont({
  src: "../assets/anek-wide.woff2",
  weight: "400",
  variable: "--font-anek",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = (locale: Locale) =>
  [bowlby, anton, satoshi, ...(locale === "en" ? [] : [anek])].map((font) => font.variable).join(" ");
