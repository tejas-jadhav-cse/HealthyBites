import type { Outlet, SiteSettings } from "@/content/types";

/** Always English: the kitchen reads it. */
const HELLO = "Hi Healthy Bites! I would like to order.";

export const whatsappUrl = (number: string, message = HELLO) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle.replace(/^@/, "")}/`;

export const displayPhone = (phone: string) => phone.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3");

/** The four ways to order from one outlet. `null` = not on offer there, or not given to us yet. */
export const orderLinks = (settings: SiteSettings, { zomato, swiggy, phone }: Pick<Outlet, "zomato" | "swiggy" | "phone">) => ({
  zomato,
  swiggy,
  whatsapp: settings.whatsapp && whatsappUrl(settings.whatsapp),
  call: phone && `tel:${phone}`,
});

/** "Opp. Dairy Don ice cream, College Road, Nashik 422005"; a missing street shows as a [placeholder]. */
export const addressLine = ({ address, city, postalCode }: Outlet, missing: string) =>
  `${address ?? `[${missing}]`}, ${[city, postalCode].filter(Boolean).join(" ")}`;

/** Google Maps with the route already set; on a phone this opens the app. */
export const directionsUrl = ({ placeId, name, city, mapUrl }: Outlet) =>
  placeId
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Healthy Bites, ${name}, ${city}`)}&destination_place_id=${placeId}`
    : mapUrl;

export type OrderChannel = keyof ReturnType<typeof orderLinks>;
