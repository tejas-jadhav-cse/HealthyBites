/**
 * Every photo and video on the site. A shot without a file shows as a flat green block
 * with its name on it. To fill one: put the file in public/media and set `src`.
 * Only real photos and video of Healthy Bites: no stock, no AI images.
 */
export type Shot = {
  /** What to shoot; printed on the placeholder. */
  label: string;
  kind: "photo" | "video";
  /** "/media/hero.mp4" or "/media/plate.jpg" */
  src: string | null;
  /** Still frame for a video, shown until it plays. */
  poster?: string;
  /** What the picture shows, for people who cannot see it. */
  alt?: string;
  /** A phone shows only a slice of a wide photo: which one, as an object-position class. */
  onPhone?: string;
};

const photo = (label: string): Shot => ({ label, kind: "photo", src: null });
const video = (label: string): Shot => ({ label, kind: "video", src: null });

export const shots = {
  // Stand-in made with an AI tool, an exception to the rule above, as is the menu photo. Replace both with real ones.
  hero: {
    ...video("Hero video: chaap on tandoor, 10 s loop"),
    src: "/media/hero.mp4",
    poster: "/media/hero.jpg",
    alt: "Chaap brushed with marinade, roasted in the tandoor, plated with green chutney and eaten",
  },
  team: [
    video("Team video 1: at the tandoor, upright, 8 s"),
    video("Team video 2: brushing on marinade, upright, 8 s"),
    video("Team video 3: plating up, upright, 8 s"),
    video("Team video 4: at the counter, upright, 8 s"),
  ],
  customers: Array.from({ length: 9 }, (_, i) => photo(`Customer photo ${i + 1}: eating or holding chaap`)),
  menu: {
    ...photo("Menu photo: a table full of plates, from above"),
    src: "/media/menu.webp",
    onPhone: "max-md:object-[84%_50%]",
    alt: "A wooden table full of chaap plates seen from above: tandoori, malai, pudina, makhani, kurkure and cheese, with green chutney, onion rings and rumali roti",
  },
  plates: [
    photo("Plate photo: malai chaap"),
    photo("Plate photo: tandoori chaap"),
    photo("Plate photo: a wrap, cut open"),
    photo("Plate photo: paneer tikka"),
    photo("Plate photo: the first bite"),
    photo("Plate photo: rumali roti and chutney"),
    photo("Plate photo: stuff chaap, cut open"),
  ],
  outlets: photo("Outlets photo: shop front at night"),
  partner: photo("Partner photo: owner behind the counter"),
  story: photo("Story photo: the first tandoor or the family"),
  storyWork: [
    photo("Kitchen photo: winding soya on the stick"),
    photo("Kitchen photo: sticks in the marinade"),
    photo("Kitchen photo: sticks in the tandoor"),
  ],
};

/** The owner's own logo. A new file goes in public/media; never a redrawn one. */
export const logo = {
  src: "/media/logo.png",
  width: 1495,
  height: 766,
};

/** Cut-outs on the menu cards, by "flavour/format": { "malai/chaap": "/media/malai-chaap.png" }. */
export const cutouts: Record<string, string> = {};
