import type { Metadata } from "next";
import { Roll } from "@/components/ui/Roll";
import { Title } from "@/components/ui/Title";
import { en } from "@/i18n/en";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: `${en.notFound.title.join(" ")} | Healthy Bites`,
  robots: { index: false },
};

/** Unmatched URLs have no language, so this page speaks English. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables("en")}>
      <body>
        <main className="grid min-h-svh content-center justify-items-center px-gutter py-16 text-center">
          <Title as="h1" size="hero" lines={en.notFound.title} now className="text-lime" />
          <p className="mt-6 text-lg">{en.notFound.line}</p>
          {/* A full load on purpose: this document sits outside the app layout. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="sticker mt-10">
            <Roll>{en.notFound.back}</Roll>
          </a>
        </main>
      </body>
    </html>
  );
}
