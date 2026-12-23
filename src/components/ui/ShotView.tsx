import Image from "next/image";
import type { Shot } from "@/content/shots";
import { LoopVideo } from "./LoopVideo";

const LOOKS = ["", "-scale-x-100", "rotate-180", "-scale-y-100"];

/**
 * Fills its (positioned) parent with a photo or a looping video. Without a file it is a flat
 * green or lime block that says which shot goes here.
 */
export function ShotView({
  shot,
  sizes = "100vw",
  priority,
  soundLabel,
  place = "center",
  tone = "forest",
}: {
  shot: Shot;
  sizes?: string;
  priority?: boolean;
  soundLabel?: string;
  /** Where the placeholder text sits; "bottom" keeps it clear of a headline. */
  place?: "center" | "bottom" | "above-edge";
  tone?: "forest" | "lime";
}) {
  if (!shot.src) {
    // Turned a different way for each shot, so a row of them does not look stamped.
    const turn = LOOKS[[...shot.label].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % LOOKS.length];
    return (
      <div
        data-placeholder
        className={`absolute inset-0 flex justify-center overflow-clip p-4 text-center ${
          tone === "lime" ? "bg-lime text-night" : "bg-forest text-lime"
        } ${{ center: "items-center", bottom: "items-end pb-6", "above-edge": "items-end pb-[clamp(6.5rem,15vw,17rem)]" }[place]}`}
      >
        <svg
          viewBox="0 0 548 867"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className={`absolute inset-0 size-full ${turn} ${tone === "lime" ? "text-cream" : "text-night"}`}
          fill="currentColor"
        >
          <polygon points="0 14 53 317 197 234 171 462 378 395 303 651 548 867 332 643 437 339 232 392 278 120 114 197 95 0" />
        </svg>
        <span className="label relative max-w-56 text-balance">{shot.label}</span>
      </div>
    );
  }
  if (shot.kind === "video") {
    return <LoopVideo src={shot.src} poster={shot.poster} alt={shot.alt} eager={priority} soundLabel={soundLabel} />;
  }
  return (
    <Image
      src={shot.src}
      alt={shot.alt ?? ""}
      fill
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      className={`object-cover ${shot.onPhone ?? ""}`}
      draggable={false}
    />
  );
}
