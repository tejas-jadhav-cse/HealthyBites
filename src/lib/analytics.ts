export type EventName = "order_click" | "franchise_submit" | "directions_click";

declare global {
  interface Window {
    plausible?: (name: string, options?: { props: Record<string, string> }) => void;
  }
}

/** Cookie-free events. A no-op until NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set (see layout). */
export function track(name: EventName, props: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  window.plausible?.(name, { props });
}
