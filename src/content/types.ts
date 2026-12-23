/**
 * Content model shared by the local defaults (src/content/defaults.ts) and the CMS.
 *
 * House rule: a fact we do not have is `null`, never a guess. Anything `null`
 * renders as a visible [placeholder] on the site until the owner supplies it.
 */

export type Locale = "en" | "mr" | "hi";

/** The taste notes printed on the College Road menu board, word for word. */
export type TasteTag =
  | "spicy"
  | "creamMild"
  | "creamNonSpicy"
  | "spicyCreamy"
  | "tangySpicy"
  | "sourTangySpicy"
  | "mintySpicy"
  | "pudinaMint"
  | "islandSauce"
  | "gratedCheese"
  | "periPeri"
  | "tangy"
  | "tangyCrispy";

export type Flavour = {
  slug: string;
  /** Spelling as printed on the board. */
  name: string;
  nameDeva: string;
  tag: TasteTag;
};

export type FormatSlug = "chaap" | "stuff-chaap" | "mushroom" | "paneer-tikka" | "mixed" | "wrap";

/** `half`/`full` in rupees. Wraps use `full` only. `null` = not known yet. */
export type Price = { half: number | null; full: number | null };

export type Format = {
  slug: FormatSlug;
  /** Flavours the board does not offer in this format. */
  without: string[];
  /** Wraps are sold as one size. */
  sizes: "half-full" | "single";
  prices: {
    default: Price;
    /** Malai, Afgani, Irani, Khalifa. */
    rich: Price;
    cheese: Price;
  } | null;
};

export type Extra = {
  slug: "rumali-roti" | "extra-cheese" | "extra-cream";
  price: number | null;
};

/** "HH:MM", 24-hour clock, Asia/Kolkata. A close earlier than open runs past midnight. */
export type DayHours = { open: string; close: string } | null;

export type Outlet = {
  slug: string;
  name: string;
  city: string;
  /** Street address without the city or PIN code. */
  address: string | null;
  postalCode: string | null;
  phone: string | null;
  /** The shop's own Google listing: reviews, photos, hours. */
  mapUrl: string | null;
  /** Google Maps → Share → Embed a map: the address inside src="…". */
  mapEmbed: string | null;
  /** Google's ID for the shop ("ChIJ…"), so Directions lead to the door. */
  placeId: string | null;
  /** The pin on the map of Maharashtra. */
  location: { lat: number; lng: number } | null;
  zomato: string | null;
  swiggy: string | null;
  /** Sunday first, to match Date#getDay. `null` = hours not confirmed. */
  hours: DayHours[] | null;
  /** True once the owner has signed off address and phone. */
  confirmed: boolean;
};

/** A Google review, word for word. Shorten it only by leaving whole sentences out. */
export type Review = {
  slug: string;
  name: string;
  text: string;
  /** The reviewer's own score as Google shows it, e.g. "Food 5/5". */
  score: string | null;
};

export type SiteSettings = {
  /** Copied by hand from the Google listing. */
  rating: { value: number; count: number } | null;
  /** Digits only with country code, e.g. "9190…". */
  whatsapp: string | null;
  instagram: string | null;
  /** FSSAI licence number, 14 digits. */
  fssai: string | null;
  /** Flavour slugs. They go first in the homepage row. */
  bestsellers: string[] | null;
  /** First names for the four homepage portraits, left to right. */
  team: string[] | null;
};

export type SiteContent = {
  settings: SiteSettings;
  flavours: Flavour[];
  formats: Format[];
  extras: Extra[];
  outlets: Outlet[];
  reviews: Review[];
};
