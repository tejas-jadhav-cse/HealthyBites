import type { Extra, Flavour, Format, Outlet, Review, SiteContent, SiteSettings } from "./types";

/**
 * Local content, used until the Sanity project is connected (see src/lib/cms.ts).
 * Source for every value: the client's College Road menu board and the brief.
 * `null` means "ask the owner"; the site then shows a [placeholder].
 */

export const flavours: Flavour[] = [
  { slug: "new-garlic", name: "New Garlic", nameDeva: "न्यू गार्लिक", tag: "spicy" },
  { slug: "masala", name: "Masala", nameDeva: "मसाला", tag: "spicy" },
  { slug: "malai", name: "Malai", nameDeva: "मलाई", tag: "creamMild" },
  { slug: "afgani", name: "Afgani", nameDeva: "अफगाणी", tag: "creamNonSpicy" },
  { slug: "irani", name: "Irani", nameDeva: "इराणी", tag: "spicyCreamy" },
  { slug: "achari", name: "Achari", nameDeva: "अचारी", tag: "tangySpicy" },
  { slug: "new-lemon", name: "New Lemon", nameDeva: "न्यू लेमन", tag: "sourTangySpicy" },
  { slug: "pudina", name: "Pudina", nameDeva: "पुदिना", tag: "mintySpicy" },
  { slug: "mint-spicy", name: "Mint Spicy", nameDeva: "मिंट स्पायसी", tag: "pudinaMint" },
  { slug: "khalifa", name: "Khalifa", nameDeva: "खलिफा", tag: "tangySpicy" },
  { slug: "tandoori", name: "Tandoori", nameDeva: "तंदुरी", tag: "spicy" },
  { slug: "island", name: "Island", nameDeva: "आयलंड", tag: "islandSauce" },
  { slug: "cheese", name: "Cheese", nameDeva: "चीज", tag: "gratedCheese" },
  { slug: "peri-peri", name: "Peri Peri", nameDeva: "पेरी पेरी", tag: "periPeri" },
  { slug: "salasa", name: "Salasa", nameDeva: "सालसा", tag: "spicy" },
  { slug: "kala", name: "Kala", nameDeva: "काळा", tag: "tangy" },
  { slug: "barbeque", name: "Barbeque", nameDeva: "बार्बेक्यू", tag: "tangy" },
  { slug: "tikka", name: "Tikka", nameDeva: "टिक्का", tag: "spicy" },
  { slug: "chipotle", name: "Chipotle", nameDeva: "चिपोटले", tag: "tangy" },
  { slug: "makhani", name: "Makhani", nameDeva: "मखनी", tag: "tangy" },
  { slug: "kurkure", name: "Kurkure", nameDeva: "कुरकुरे", tag: "tangyCrispy" },
];

/** On the board, chaap has Kala and Kurkure; every other column has Barbeque instead of Kala, and no Kurkure. */
const notInChaap = ["barbeque"];
const onlyInChaap = ["kala", "kurkure"];

const halfAndFull = {
  default: { half: 150, full: 260 },
  rich: { half: 150, full: 280 },
  cheese: { half: 170, full: 280 },
};

export const formats: Format[] = [
  { slug: "chaap", without: notInChaap, sizes: "half-full", prices: halfAndFull },
  // Stuff chaap, mushroom and paneer tikka: the price column is cut off in the photo.
  { slug: "stuff-chaap", without: onlyInChaap, sizes: "half-full", prices: null },
  { slug: "mushroom", without: onlyInChaap, sizes: "half-full", prices: null },
  { slug: "paneer-tikka", without: onlyInChaap, sizes: "half-full", prices: null },
  { slug: "mixed", without: onlyInChaap, sizes: "half-full", prices: halfAndFull },
  {
    slug: "wrap",
    without: onlyInChaap,
    sizes: "single",
    prices: {
      default: { half: null, full: 120 },
      rich: { half: null, full: 130 },
      cheese: { half: null, full: 140 },
    },
  },
];

export const extras: Extra[] = [
  { slug: "rumali-roti", price: 30 },
  { slug: "extra-cheese", price: 20 },
  { slug: "extra-cream", price: null },
];

export const outlets: Outlet[] = [
  {
    slug: "college-road",
    name: "College Road",
    city: "Nashik",
    address: "Opp. Dairy Don ice cream, Yeolekar Mala, College Road",
    postalCode: "422005",
    phone: "+919011967844",
    mapUrl: "https://share.google/FKHDcM1TZcc6CYN2Q",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3749.0700902840313!2d73.7643123!3d20.0055728!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bddeb995f29686b%3A0x41096a4fc8029f6!2sHealthy%20bites%20soya%20chaap!5e0!3m2!1sen!2sin!4v1798010204198!5m2!1sen!2sin",
    placeId: "ChIJa2gpX5nr3TsR9imA_KSWEAQ",
    location: { lat: 20.0055728, lng: 73.7643123 },
    zomato: "https://www.zomato.com/nashik/healthy-bites-college-road",
    swiggy: "https://www.swiggy.com/city/nashik/healthy-bites-ramdas-colony-college-road-rest330144",
    // From the Google listing, confirmed by the owner on 23 December 2026. Sunday first.
    hours: [
      { open: "18:00", close: "23:00" },
      null,
      { open: "18:00", close: "22:30" },
      { open: "18:00", close: "23:00" },
      { open: "18:00", close: "23:00" },
      { open: "18:00", close: "23:00" },
      { open: "18:00", close: "23:00" },
    ],
    confirmed: true,
  },
  {
    slug: "indira-nagar",
    name: "Indira Nagar",
    city: "Nashik",
    // Known from the owner's Zomato link only, and not on Google Maps yet. The rest is for the owner to say.
    address: null,
    postalCode: null,
    phone: null,
    mapUrl: null,
    mapEmbed: null,
    placeId: null,
    location: null,
    zomato: "https://www.zomato.com/nashik/healthy-bites-soya-chaap-indira-nagar-nasik",
    swiggy: null,
    hours: null,
    confirmed: false,
  },
];

/** Sent by the owner from the College Road listing on Google. The reviewers' own words and spelling. */
export const reviews: Review[] = [
  {
    slug: "sakshi-tiwari",
    name: "Sakshi Tiwari",
    text: "And the chutney served with chaaps was really good. Actually I finished my all paneer chaap only because of that chutney because really it was very tasty.",
    score: "Food 5/5",
  },
  {
    slug: "udit-s",
    name: "Udit S",
    text: "We tried the Soya Khalifa, Kadai, Irani, and Afghani. All have different flavours. Some creamy, some spicy and tangy. Loved all of them!",
    score: "Food 5/5",
  },
  {
    slug: "vishu-deswal",
    name: "Vishu Deswal",
    text: "We were simply exploring the streets of Nashik and found this cozy place to tempt our hunger. Do you know they serve stuffed Chaaps ?",
    score: "Food 5/5",
  },
  {
    slug: "anik-gadam",
    name: "Anik Gadam",
    text: "Taste is one of the best i have tried the chaap in pune and nashik",
    score: "Food 5/5",
  },
  {
    slug: "aakashdeep-dhanak",
    name: "आकाशदीप धनक",
    text: "Good Authentic Soya Chaap and Paneer Tikka. Not too Oily and good hygiene. multiple options available in both Panner and Soya Chaap / Tikki.",
    score: null,
  },
  {
    slug: "pavneet-singh-sethi",
    name: "Pavneet Singh Sethi",
    text: "I have been eating soya chaap from Healthy bites for more than 2 years.",
    score: "Taste 4/5",
  },
  {
    slug: "lalit",
    name: "Lalit",
    text: "Don't miss the chance to savor the flavors of this top-notch vegetarian destination.",
    score: "Food 5/5",
  },
];

export const settings: SiteSettings = {
  // Copied from the Google listing on 23 December 2026.
  rating: { value: 4.4, count: 324 },
  whatsapp: "919011967844",
  instagram: "dhealthybites",
  fssai: null,
  bestsellers: null,
  team: null,
};

export const defaultContent: SiteContent = { settings, flavours, formats, extras, outlets, reviews };
