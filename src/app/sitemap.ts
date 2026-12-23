import type { MetadataRoute } from "next";
import { localePath, locales } from "@/i18n";
import { getContent } from "@/lib/cms";
import { siteUrl } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { outlets } = await getContent();
  const paths = [
    "/",
    "/menu",
    "/outlets",
    ...outlets.map(({ slug }) => `/outlets/${slug}`),
    "/franchise",
    "/our-story",
  ];
  return paths.map((path) => ({
    url: new URL(path, siteUrl).href,
    alternates: {
      languages: Object.fromEntries(
        locales.map((code) => [code, new URL(localePath(code, path), siteUrl).href]),
      ),
    },
  }));
}
