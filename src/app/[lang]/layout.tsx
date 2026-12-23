import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/app/fonts";
import "@/app/globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Ticker } from "@/components/layout/Ticker";
import { Motion } from "@/components/motion/Motion";
import { locales } from "@/i18n";
import { palette } from "@/lib/palette";
import { loadPage } from "@/lib/page";
import { isLive, siteUrl } from "@/lib/seo";

export const dynamicParams = false;
export const revalidate = 300;

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { template: "%s | Healthy Bites", default: "Healthy Bites" },
  robots: isLive ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: palette.lime };

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { locale, t, content } = await loadPage(params);

  return (
    <html lang={locale} className={fontVariables(locale)} suppressHydrationWarning>
      <head>
        {/* Things only start hidden when there is a script to show them; if ours never arrives, show them anyway. */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js");setTimeout(function(){window.hbReady||document.documentElement.classList.remove("js")},6000)' }} />
        {plausibleDomain ? (
          <script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.tagged-events.js" />
        ) : null}
      </head>
      <body>
        <a href="#main" className="chip fixed top-12 left-3 z-60 -translate-y-40 bg-yellow text-maroon focus:translate-y-0">
          {t.common.skip}
        </a>
        <Ticker t={t} />
        <Header locale={locale} t={t} instagram={content.settings.instagram} whatsapp={content.settings.whatsapp} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer locale={locale} t={t} content={content} />
        <Motion />
      </body>
    </html>
  );
}
