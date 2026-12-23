import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * One cut-out plate, seen from above. Pictures made with an AI tool, like the hero photo: replace them
 * with cut-outs of our own plates (scripts/cut-plates.mjs).
 */
export function Plate({
  name,
  ...rest
}: {
  name: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  "data-dish"?: boolean;
  "data-side"?: boolean;
}) {
  return (
    <Image
      src={`/media/plates/${name}.webp`}
      alt=""
      width={960}
      height={960}
      loading="eager"
      fetchPriority="low"
      draggable={false}
      {...rest}
    />
  );
}
