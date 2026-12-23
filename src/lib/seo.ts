import type { Metadata } from "next";
import { logo } from "@/content/shots";
import type { Locale, Outlet, SiteContent } from "@/content/types";
import { type Dictionary, localePath, locales } from "@/i18n";
import { instagramUrl } from "./order";
import { flavoursIn, priceFor } from "./price";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Search engines stay out until the owner has replaced the placeholders:
 * set SITE_LIVE=true on the production deployment to open the doors.
 */
export const isLive = process.env.SITE_LIVE === "true";

export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const url = localePath(locale, path);
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(locales.map((code) => [code, localePath(code, path)])),
        "x-default": path,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Healthy Bites",
      type: "website",
      // Next.js only adds the picture to the homepage by itself, so every page names it.
      images: [{ url: "/en/opengraph-image", width: 1200, height: 630, alt: "Healthy Bites. Chaap straight off the tandoor." }],
    },
  };
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** schema.org Restaurant for one outlet. Unknown facts are left out, never padded. */
export function restaurantSchema(outlet: Outlet, content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${siteUrl}/outlets/${outlet.slug}#restaurant`,
    name: `Healthy Bites, ${outlet.name}`,
    url: `${siteUrl}/outlets/${outlet.slug}`,
    ...(logo && { logo: `${siteUrl}${logo.src}` }),
    servesCuisine: ["Indian", "Vegetarian"],
    address: {
      "@type": "PostalAddress",
      ...(outlet.address && { streetAddress: outlet.address }),
      addressLocality: outlet.city,
      addressRegion: "Maharashtra",
      ...(outlet.postalCode && { postalCode: outlet.postalCode }),
      addressCountry: "IN",
    },
    ...(outlet.location && { geo: { "@type": "GeoCoordinates", latitude: outlet.location.lat, longitude: outlet.location.lng } }),
    ...(outlet.mapUrl && { hasMap: outlet.mapUrl }),
    ...(outlet.phone && { telephone: outlet.phone }),
    ...(outlet.hours && {
      openingHoursSpecification: outlet.hours.flatMap((hours, day) =>
        hours
          ? [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: DAYS[day],
                opens: hours.open,
                closes: hours.close,
              },
            ]
          : [],
      ),
    }),
    hasMenu: `${siteUrl}/menu`,
    ...(content.settings.instagram && { sameAs: [instagramUrl(content.settings.instagram)] }),
  };
}

export function menuSchema(content: SiteContent, t: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Healthy Bites menu",
    url: `${siteUrl}/menu`,
    hasMenuSection: content.formats.map((format) => ({
      "@type": "MenuSection",
      name: t.formats[format.slug],
      hasMenuItem: flavoursIn(format, content.flavours).map((flavour) => {
        const price = priceFor(format, flavour);
        const offers = price
          ? [
              price.half !== null && { name: t.common.half, price: price.half },
              price.full !== null && {
                name: t.common.full,
                price: price.full,
              },
            ].flatMap((offer) =>
              offer ? [{ "@type": "Offer", ...offer, priceCurrency: "INR" }] : [],
            )
          : [];
        return {
          "@type": "MenuItem",
          name: `${flavour.name} ${t.formats[format.slug]}`,
          suitableForDiet: "https://schema.org/VegetarianDiet",
          ...(offers.length > 0 && { offers }),
        };
      }),
    })),
  };
}
