import { pop } from "./pop";

/**
 * The small bowls ([data-toy], with a picture inside) are toys: drag them, throw them, tap them. They bounce
 * off the edges of the screen, knock into each other and roll home. A bowl in play is a copy on top of the
 * page, so no section can cut it off; its own place stays empty until it is back.
 */

type Bowl = {
  toy: HTMLElement;
  ghost: HTMLElement;
  size: number;
  /** Middle and speed, in pixels of the window. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Degrees, and degrees a second. */
  turn: number;
  spin: number;
  grown: number;
  mode: "held" | "free" | "home";
  /** Seconds in this mode. */
  age: number;
  hand: { id: number; x: number; y: number; dx: number; dy: number; far: number } | null;
};

const BOUNCE = 0.75;
const TOP_SPEED = 3000;
const cap = (speed: number) => Math.max(-TOP_SPEED, Math.min(TOP_SPEED, speed));
const either = () => (Math.random() < 0.5 ? -1 : 1);

/** Where a bowl belongs right now, and how it lies there. */
function homeOf(toy: HTMLElement) {
  const box = toy.getBoundingClientRect();
  const lies = new DOMMatrix(getComputedStyle(toy).transform);
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    turn: (Math.atan2(lies.b, lies.a) * 180) / Math.PI,
    there: toy.isConnected && box.width > 0,
  };
}

/** Starts the game on this page. Returns the off switch. */
export function playWithBowls() {
  const bowls = new Map<HTMLElement, Bowl>();
  let frame = 0;
  let before = 0;

  const lift = (toy: HTMLElement) => {
    const picture = toy.querySelector("img");
    if (!picture) return null;
    const home = homeOf(toy);
    const ghost = document.createElement("img");
    ghost.src = picture.currentSrc || picture.src;
    ghost.alt = "";
    ghost.draggable = false;
    ghost.className = "toy-ghost";
    ghost.style.width = ghost.style.height = `${toy.offsetWidth}px`;
    document.body.append(ghost);
    toy.style.opacity = "0";
    const bowl: Bowl = {
      toy, ghost, size: toy.offsetWidth, x: home.x, y: home.y, vx: 0, vy: 0,
      turn: home.turn, spin: 0, grown: 1, mode: "free", age: 0, hand: null,
    };
    bowls.set(toy, bowl);
    draw(bowl);
    if (!frame) {
      before = performance.now();
      frame = requestAnimationFrame(step);
    }
    return bowl;
  };

  const putBack = (bowl: Bowl) => {
    bowl.toy.style.opacity = "";
    bowl.ghost.remove();
    bowls.delete(bowl.toy);
  };

  const draw = ({ ghost, size, x, y, turn, grown }: Bowl) => {
    ghost.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${grown.toFixed(3)})`;
  };

  const setMode = (bowl: Bowl, mode: Bowl["mode"]) => {
    bowl.mode = mode;
    bowl.age = 0;
  };

  const move = (bowl: Bowl, dt: number) => {
    bowl.age += dt;
    bowl.grown += ((bowl.mode === "held" ? 1.25 : 1) - bowl.grown) * (1 - Math.exp(-14 * dt));

    if (bowl.mode === "held" && bowl.hand) {
      const { x, y } = bowl;
      const follow = 1 - Math.exp(-26 * dt);
      bowl.x += (bowl.hand.x - bowl.hand.dx - x) * follow;
      bowl.y += (bowl.hand.y - bowl.hand.dy - y) * follow;
      bowl.vx = bowl.vx * 0.65 + ((bowl.x - x) / dt) * 0.35;
      bowl.vy = bowl.vy * 0.65 + ((bowl.y - y) / dt) * 0.35;
      bowl.spin += (bowl.vx * 0.5 - bowl.spin) * (1 - Math.exp(-8 * dt));
      bowl.turn += bowl.spin * dt;
      return;
    }

    if (bowl.mode === "free") {
      const slow = Math.exp(-1.4 * dt);
      bowl.vx *= slow;
      bowl.vy *= slow;
      bowl.spin *= slow;
      bowl.x += bowl.vx * dt;
      bowl.y += bowl.vy * dt;
      bowl.turn += bowl.spin * dt;
      const half = bowl.size / 2;
      const speed = Math.hypot(bowl.vx, bowl.vy);
      const [width, height] = [document.documentElement.clientWidth, window.innerHeight];
      const side = bowl.x < half && bowl.vx < 0 ? -1 : bowl.x > width - half && bowl.vx > 0 ? 1 : 0;
      const end = bowl.y < half && bowl.vy < 0 ? -1 : bowl.y > height - half && bowl.vy > 0 ? 1 : 0;
      if (side) bowl.vx *= -BOUNCE;
      if (end) bowl.vy *= -BOUNCE;
      if (side || end) {
        bowl.spin = -bowl.spin * 0.8;
        if (speed > 500) pop(bowl.x + side * half, bowl.y + end * half, ["night", "yellow"]);
      }
      if ((bowl.age > 0.7 && speed < 280) || bowl.age > 2.4) setMode(bowl, "home");
      return;
    }

    // Home on a soft spring, with a little wobble at the end.
    const home = homeOf(bowl.toy);
    if (!home.there || Math.abs(home.y - window.innerHeight / 2) > window.innerHeight * 1.5) return putBack(bowl);
    bowl.vx += (-55 * (bowl.x - home.x) - 9 * bowl.vx) * dt;
    bowl.vy += (-55 * (bowl.y - home.y) - 9 * bowl.vy) * dt;
    const lies = home.turn + 360 * Math.round((bowl.turn - home.turn) / 360);
    bowl.spin += (-40 * (bowl.turn - lies) - 9 * bowl.spin) * dt;
    bowl.x += bowl.vx * dt;
    bowl.y += bowl.vy * dt;
    bowl.turn += bowl.spin * dt;
    const near = Math.hypot(bowl.x - home.x, bowl.y - home.y) < 0.7 && Math.abs(bowl.turn - lies) < 0.8;
    if (near && Math.hypot(bowl.vx, bowl.vy) < 12) putBack(bowl);
  };

  /** A bowl that runs into another one passes its speed on, and wakes it if it was lying still. */
  const knock = () => {
    const all = [...document.querySelectorAll<HTMLElement>("[data-toy]")];
    for (const a of [...bowls.values()]) {
      if (a.mode === "home") continue;
      for (const toy of all) {
        if (toy === a.toy) continue;
        let b = bowls.get(toy) ?? null;
        const at = b ?? homeOf(toy);
        if (!b && !(at as ReturnType<typeof homeOf>).there) continue;
        const reach = (a.size + toy.offsetWidth) / 2;
        const [dx, dy] = [at.x - a.x, at.y - a.y];
        const apart = Math.hypot(dx, dy) || 1;
        if (apart >= reach) continue;
        const [nx, ny] = [dx / apart, dy / apart];
        const closing = (a.vx - (b?.vx ?? 0)) * nx + (a.vy - (b?.vy ?? 0)) * ny;
        if (closing < 60 || b?.mode === "held") continue;
        b ??= lift(toy);
        if (!b) continue;
        b.vx = cap(b.vx + closing * nx);
        b.vy = cap(b.vy + closing * ny);
        b.spin += closing * 0.6 * either();
        b.x = a.x + nx * reach;
        b.y = a.y + ny * reach;
        setMode(b, "free");
        if (a.mode === "free") {
          a.vx -= closing * nx * 0.9;
          a.vy -= closing * ny * 0.9;
        }
        if (closing > 350) pop(a.x + (nx * a.size) / 2, a.y + (ny * a.size) / 2, ["night", "yellow"]);
      }
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - before) / 1000));
    before = now;
    for (const bowl of [...bowls.values()]) move(bowl, dt);
    knock();
    for (const bowl of bowls.values()) draw(bowl);
    frame = bowls.size ? requestAnimationFrame(step) : 0;
  };

  const heldBy = (id: number) => [...bowls.values()].find((bowl) => bowl.hand?.id === id);

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const flying = [...bowls.values()].find((bowl) => bowl.ghost === event.target);
    const toy = event.target.closest<HTMLElement>("[data-toy]");
    const bowl = flying ?? (toy && !bowls.has(toy) ? lift(toy) : null);
    if (!bowl || bowl.hand) return;
    setMode(bowl, "held");
    bowl.hand = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      dx: event.clientX - bowl.x, dy: event.clientY - bowl.y, far: 0,
    };
    document.documentElement.classList.add("toy-held");
  };
  const drag = (event: PointerEvent) => {
    const hand = heldBy(event.pointerId)?.hand;
    if (!hand) return;
    hand.far += Math.hypot(event.clientX - hand.x, event.clientY - hand.y);
    hand.x = event.clientX;
    hand.y = event.clientY;
  };
  const up = (event: PointerEvent) => {
    const bowl = heldBy(event.pointerId);
    if (!bowl?.hand) return;
    if (bowl.hand.far < 8 && bowl.age < 0.35) {
      // A tap sends it off by itself.
      bowl.vx = either() * (350 + Math.random() * 450);
      bowl.vy = -(550 + Math.random() * 450);
      bowl.spin = either() * 1000;
    } else {
      bowl.vx = cap(bowl.vx * 1.15);
      bowl.vy = cap(bowl.vy * 1.15);
      bowl.spin = cap(bowl.spin + bowl.vx * 0.4);
    }
    bowl.hand = null;
    setMode(bowl, "free");
    document.documentElement.classList.remove("toy-held");
  };

  document.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", drag, { passive: true });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return () => {
    cancelAnimationFrame(frame);
    for (const bowl of [...bowls.values()]) putBack(bowl);
    document.documentElement.classList.remove("toy-held");
    document.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", drag);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}
