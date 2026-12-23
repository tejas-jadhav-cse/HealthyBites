import type { Outlet } from "@/content/types";
import { type MapView, stateOutline, stateView } from "./paths";

type Pin = { key: string; name: string; x: number; y: number };

/** Pins that fall inside the view, as a percentage from the left and the top. */
export function pinsFor(view: MapView, outlets: Outlet[]): Pin[] {
  return outlets.flatMap(({ slug, name, location }) => {
    if (!location) return [];
    const { lat, lng } = location;
    const x = ((lng - view.west) / (view.east - view.west)) * 100;
    const y = ((view.north - lat) / (view.north - view.south)) * 100;
    return x > 0 && x < 100 && y > 0 && y < 100 ? [{ key: slug, name, x, y }] : [];
  });
}

/** Maharashtra, for the franchise pages. */
export function StateMap({ outlets, label, className = "" }: { outlets: Outlet[]; label: string; className?: string }) {
  const { width, height } = stateView;
  // Outlets in the same city share a pin at this size.
  const cities = [...new Map(outlets.filter((outlet) => outlet.location).map((outlet) => [outlet.city, outlet])).values()];
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} className={className}>
      <path d={stateOutline} className="fill-forest" />
      {pinsFor(stateView, cities).map((pin) => (
        <DropPin key={pin.key} x={(pin.x / 100) * width} y={(pin.y / 100) * height} scale={1.9} />
      ))}
    </svg>
  );
}

/** The tip of the drop sits exactly on the outlet. */
function DropPin({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0C-5-10-15-17-15-28a15 15 0 0 1 30 0C15-17 5-10 0 0Z" className="fill-lime" />
      <circle cy="-28" r="6" className="fill-night" />
    </g>
  );
}
