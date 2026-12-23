import { defaultContent } from "@/content/defaults";
import type { Format, Outlet, Price, SiteContent } from "@/content/types";

/**
 * Content comes from Sanity when SANITY_PROJECT_ID is set, else from src/content/defaults.ts.
 * Plain GROQ over HTTP: no CMS client ships to the browser.
 */
const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET ?? "production";
const API_VERSION = "2026-01-01";
const REVALIDATE_SECONDS = 300;

const QUERY = `{
  "settings": *[_type == "siteSettings"][0]{
    rating, whatsapp, instagram, fssai, team,
    "bestsellers": bestsellers[]->slug.current
  },
  "flavours": *[_type == "flavour"] | order(order asc){
    "slug": slug.current, name, nameDeva, tag
  },
  "formats": *[_type == "format"] | order(order asc){
    "slug": slug.current, "without": without[]->slug.current, sizes, prices
  },
  "extras": *[_type == "extra"] | order(order asc){ "slug": slug.current, price },
  "outlets": *[_type == "outlet"] | order(order asc){
    "slug": slug.current, name, city, address, postalCode, phone, mapUrl, mapEmbed, placeId, location, zomato, swiggy, confirmed,
    "hours": hours[]{ open, close, closed }
  },
  "reviews": *[_type == "review"] | order(order asc){ "slug": slug.current, name, text, score }
}`;

/** An empty list in the CMS means "not filled in yet", so the local default stays. */
const orDefault = <T>(list: T[] | null | undefined, fallback: T[]): T[] =>
  list && list.length > 0 ? list : fallback;

/** Sanity leaves out what is not filled in; the site's rule is that unknown is `null`. */
const price = (value?: Partial<Price>): Price => ({
  half: value?.half ?? null,
  full: value?.full ?? null,
});

const format = (value: Format): Format => ({
  ...value,
  without: value.without ?? [],
  prices: value.prices && {
    default: price(value.prices.default),
    rich: price(value.prices.rich),
    cheese: price(value.prices.cheese),
  },
});

type CmsDay = { open: string | null; close: string | null; closed: boolean | null };

const outlet = (value: Omit<Outlet, "hours"> & { hours: CmsDay[] | null }): Outlet => ({
  ...value,
  // This ends up in a frame on our pages, so nothing but Google Maps gets through.
  mapEmbed: value.mapEmbed?.startsWith("https://www.google.com/maps/embed?") ? value.mapEmbed : null,
  confirmed: value.confirmed ?? false,
  // Anything but a whole week would show the wrong day, so treat it as unknown.
  hours:
    value.hours?.length === 7
      ? value.hours.map(({ open, close, closed }) => (closed || !open || !close ? null : { open, close }))
      : null,
});

type CmsResult = Omit<Partial<SiteContent>, "outlets"> & { outlets?: Parameters<typeof outlet>[0][] };

export async function getContent(): Promise<SiteContent> {
  if (!projectId) return defaultContent;

  const url = new URL(
    `https://${projectId}.apicdn.sanity.io/v${API_VERSION}/data/query/${dataset}`,
  );
  url.searchParams.set("query", QUERY);

  try {
    const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS, tags: ["content"] } });
    if (!response.ok) throw new Error(`Sanity answered ${response.status}`);
    const { result } = (await response.json()) as { result: CmsResult };
    return {
      settings: { ...defaultContent.settings, ...result.settings },
      flavours: orDefault(result.flavours, defaultContent.flavours),
      formats: orDefault(result.formats?.map(format), defaultContent.formats),
      extras: orDefault(result.extras, defaultContent.extras),
      outlets: orDefault(result.outlets?.map(outlet), defaultContent.outlets),
      reviews: orDefault(result.reviews, defaultContent.reviews),
    };
  } catch (error) {
    // A CMS outage must not take the site down; the last known defaults still sell chaap.
    console.error("[cms] falling back to local content:", error);
    return defaultContent;
  }
}
