"use client";

import { useEffect, useRef, useState } from "react";

/** Silent loop. Stays on its still frame for visitors who ask for less motion. */
export function LoopVideo({
  src,
  poster,
  alt,
  eager,
  soundLabel,
}: {
  src: string;
  poster?: string;
  alt?: string;
  eager?: boolean;
  /** Adds the lime sound button. */
  soundLabel?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (calm.matches) video.current?.pause();
      else void video.current?.play().catch(() => {});
    };
    apply();
    calm.addEventListener("change", apply);
    return () => calm.removeEventListener("change", apply);
  }, []);

  return (
    <>
      <video
        ref={video}
        src={src}
        poster={poster}
        aria-label={alt}
        className="absolute inset-0 size-full object-cover"
        muted={muted}
        loop
        playsInline
        preload={eager ? "auto" : "metadata"}
      />
      {soundLabel ? (
        <button
          type="button"
          aria-label={soundLabel}
          aria-pressed={!muted}
          onClick={() => setMuted(!muted)}
          className="press absolute right-4 bottom-4 grid size-12 place-items-center rounded-full bg-lime text-night"
        >
          <SoundIcon off={muted} />
        </button>
      ) : null}
    </>
  );
}

export function SoundIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" strokeLinejoin="round" />
      {off ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M17 8q3 4 0 8" />}
    </svg>
  );
}
