import type { CSSProperties } from "react";

/** Our own heat zigzags: fat at one end, a point at the other. */
const ZIGS = {
  a: ["0 0 149 165", "0 6 25 80 86 60 78 121 149 165 87 117 103 42 36 59 21 0"],
  b: ["0 0 159 190", "137 0 115 64 53 39 67 125 0 190 77 128 71 62 125 88 159 9"],
  c: ["0 0 266 171", "7 171 89 149 102 47 161 100 266 0 162 84 89 9 66 127 0 141"],
  d: ["0 0 257 198", "257 170 188 151 176 34 97 104 0 0 95 120 160 70 164 169 247 198"],
  e: ["0 0 223 304", "0 8 30 111 100 89 91 160 184 184 144 240 223 304 157 239 205 176 110 148 125 59 47 80 29 0"],
  f: ["0 0 548 867", "0 14 53 317 197 234 171 462 378 395 303 651 548 867 332 643 437 339 232 392 278 120 114 197 95 0"],
  g: ["0 0 466 920", "374 0 312 167 154 68 221 403 31 479 174 718 0 920 206 722 89 500 279 437 246 212 348 292 466 39"],
} as const;

export function Zig({
  shape,
  className = "",
  origin = "50% 50%",
  wait,
}: {
  shape: keyof typeof ZIGS;
  className?: string;
  /** The corner it grows out of. */
  origin?: string;
  wait?: string;
}) {
  const [box, points] = ZIGS[shape];
  return (
    <svg
      viewBox={box}
      aria-hidden="true"
      data-reveal="zig"
      className={`pointer-events-none absolute ${className}`}
      style={{ transformOrigin: origin, ...(wait && { "--wait": wait }) } as CSSProperties}
      fill="currentColor"
    >
      <polygon points={points} />
    </svg>
  );
}

/** A flying ember. */
export function Ember({ className = "", wait }: { className?: string; wait?: string }) {
  return (
    <svg
      viewBox="0 0 40 52"
      aria-hidden="true"
      data-reveal="zig"
      className={`pointer-events-none absolute text-yellow ${className}`}
      style={wait ? ({ "--wait": wait } as CSSProperties) : undefined}
      fill="currentColor"
    >
      <path d="M20 0q3 21 20 26-17 5-20 26-3-21-20-26Q17 21 20 0Z" />
    </svg>
  );
}

/** Three splinters flying off a corner. `Sticker` shows them on hover; `on` keeps them there. */
export function Spark({ side, on = false, className = "" }: { side: "a" | "b"; on?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 60 68"
      aria-hidden="true"
      fill="currentColor"
      className={`spark ${on ? "spark-on" : ""} spark-${side} ${className}`}
    >
      {side === "a" ? (
        <>
          <polygon points="48 40 8 6 20 1" />
          <polygon points="55 28 46 6 56 3" />
          <polygon points="40 54 2 52 4 62" />
        </>
      ) : (
        <>
          <polygon points="12 28 52 62 40 67" />
          <polygon points="5 40 14 62 4 65" />
          <polygon points="20 14 58 16 56 6" />
        </>
      )}
    </svg>
  );
}

const SPIKES = [
  "0 200 0 118 58 62 116 152 198 12 262 126 320 82 374 178 474 0 566 116 642 38 712 164 802 86 848 134 934 20 1012 160 1088 68 1150 122 1240 6 1316 144 1386 54 1440 110 1440 200",
  "0 200 0 66 84 128 150 24 214 148 330 0 398 112 452 74 528 176 628 34 700 138 764 92 832 170 948 4 1022 120 1096 48 1160 156 1258 18 1330 134 1392 72 1440 130 1440 200",
];

/** The jagged edge between two sections: flames in the colour of the section below. */
export function Spikes({ cut = 0, className = "" }: { cut?: 0 | 1; className?: string }) {
  return (
    <div aria-hidden="true" data-reveal="spikes" className={`pointer-events-none relative -mb-px h-[clamp(5.5rem,14vw,16rem)] overflow-x-clip ${className}`}>
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="absolute -bottom-px left-1/2 -ml-[max(50%,30rem)] h-full w-[max(100%,60rem)]"
        style={{ transformOrigin: "50% 100%" }}
        fill="currentColor"
      >
        <polygon points={SPIKES[cut]} />
      </svg>
    </div>
  );
}
