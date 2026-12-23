import type { UseEmblaCarouselType } from "embla-carousel-react";

type Embla = NonNullable<UseEmblaCarouselType[1]>;
type Engine = ReturnType<Embla["internalEngine"]>;

/** How much of the way still to go is covered in one step, sixty steps a second. Lower is softer. */
const EASE = 0.12;

/**
 * Lets a carousel ride on the page scroll: down moves it along, up moves it back, and it glides to rest
 * when the scrolling stops. `ratio` is how far it goes for each pixel of page. It takes the place of
 * Embla's own scroll body, so dragging and the arrows carry on from wherever the row is.
 * Returns the off switch.
 */
export function rideScroll(embla: Embla, ratio: number) {
  /** What the row still has to travel, in pixels; positive is forwards. */
  let ahead = 0;
  let way = -1;
  let inSight = false;
  let last = window.scrollY;
  let engine: Engine;
  let own: Engine["scrollBody"];
  let body: Engine["scrollBody"];

  const seek = () => {
    const { location, previousLocation, target, limit, index, indexPrevious } = engine;
    const move = Math.abs(ahead) < 0.05 ? ahead : ahead * EASE;
    ahead -= move;
    if (move) way = -Math.sign(move);
    previousLocation.set(location);
    location.add(-move);
    if (!engine.options.loop) location.set(limit.constrain(location.get()));
    target.set(location);
    // Keep Embla's idea of the current card right, so the arrows go to the neighbour of what you see.
    const near = engine.scrollTarget.byDistance(0, false).index;
    if (near !== index.get()) {
      indexPrevious.set(index.get());
      index.set(near);
      engine.eventHandler.emit("select");
    }
    return body;
  };

  const adopt = () => {
    ahead = 0;
    engine = embla.internalEngine();
    own = engine.scrollBody;
    body = { ...own, seek, settled: () => ahead === 0, direction: () => way, velocity: () => -ahead * EASE };
  };

  /** A hand or an arrow is moving the row: leave it to Embla. */
  const letGo = () => {
    ahead = 0;
    engine.scrollBody = own;
  };

  const onScroll = () => {
    const moved = window.scrollY - last;
    last = window.scrollY;
    // A leap to another part of the page is not scrolling.
    if (!inSight || Math.abs(moved) > window.innerHeight) return;
    if (engine.scrollBody === own) {
      const busy = Math.abs(engine.target.get() - engine.location.get()) > 0.5;
      if (busy || engine.dragHandler.pointerDown()) return;
      engine.scrollBody = body;
    }
    ahead += moved * ratio;
    engine.animation.start();
  };

  adopt();
  embla.on("pointerDown", letGo).on("reInit", adopt);
  const sight = new IntersectionObserver(([entry]) => {
    inSight = entry.isIntersecting;
  });
  sight.observe(embla.rootNode());
  window.addEventListener("scroll", onScroll, { passive: true });

  return {
    letGo,
    stop: () => {
      window.removeEventListener("scroll", onScroll);
      sight.disconnect();
      embla.off("pointerDown", letGo).off("reInit", adopt);
      letGo();
    },
  };
}
