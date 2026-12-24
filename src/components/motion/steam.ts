/** How long fresh steam keeps coming after the last change to the selection, in seconds. */
const HOT = 6;
/** One puff in this many is a spark of fire instead. */
const FIRE = 9;
const MOST = 70;

type Puff = {
  x: number;
  y: number;
  age: number;
  life: number;
  size: number;
  rise: number;
  sway: number;
  phase: number;
  /** "r g b" for steam, a colour for fire. */
  tint: string;
  fire: boolean;
};
type Line = { x: number; y: number; width: number; pale: boolean };

/** Steam off any words someone selects, as if they came out of the tandoor. Returns the off switch. */
export function steamOnSelect() {
  let canvas: HTMLCanvasElement | null = null;
  let puffs: Puff[] = [];
  let lines: Line[] = [];
  let frame = 0;
  let last = 0;
  let looked = 0;
  let hot = 0;
  let due = 0;
  let scrolled = 0;

  const fit = () => {
    if (!canvas) return;
    const sharp = Math.min(2, window.devicePixelRatio);
    canvas.width = document.documentElement.clientWidth * sharp;
    canvas.height = window.innerHeight * sharp;
    canvas.getContext("2d")?.setTransform(sharp, 0, 0, sharp, 0, 0);
  };

  const puff = () => {
    // Longer lines give off more.
    let spot = Math.random() * lines.reduce((sum, line) => sum + line.width, 0);
    const line = lines.find((item) => (spot -= item.width) <= 0) ?? lines[0];
    const fire = Math.random() < 1 / FIRE;
    puffs.push({
      x: line.x + Math.random() * line.width,
      y: line.y + 4,
      age: 0,
      life: fire ? 0.9 + Math.random() * 0.5 : 1.7 + Math.random() * 1.1,
      size: fire ? 2 + Math.random() * 2 : 9 + Math.random() * 9,
      rise: fire ? 70 + Math.random() * 50 : 32 + Math.random() * 26,
      sway: 6 + Math.random() * 10,
      phase: Math.random() * 6.28,
      tint: fire ? (Math.random() < 0.5 ? "#fac73c" : "#e6473c") : line.pale ? "32 92 55" : "255 255 255",
      fire,
    });
  };

  const paint = (pen: CanvasRenderingContext2D, item: Puff) => {
    const done = item.age / item.life;
    const x = item.x + Math.sin(item.phase + item.age * 2.4) * item.sway * done;
    const y = item.y - item.rise * item.age;
    if (item.fire) {
      const r = item.size * (1 - done);
      pen.globalAlpha = 1 - done * done;
      pen.fillStyle = item.tint;
      pen.beginPath();
      // The four-pointed ember seen all over the site.
      pen.moveTo(x, y - r * 2.2);
      pen.quadraticCurveTo(x, y, x + r * 1.6, y);
      pen.quadraticCurveTo(x, y, x, y + r * 2.2);
      pen.quadraticCurveTo(x, y, x - r * 1.6, y);
      pen.quadraticCurveTo(x, y, x, y - r * 2.2);
      pen.fill();
      return;
    }
    const r = item.size * (1 + done * 1.9);
    const thick = Math.sin(Math.PI * Math.min(1, done * 1.15 + 0.02)) * (item.tint[0] === "3" ? 0.17 : 0.22);
    if (thick <= 0) return;
    const cloud = pen.createRadialGradient(0, 0, 0, 0, 0, r);
    cloud.addColorStop(0, `rgb(${item.tint} / ${thick.toFixed(3)})`);
    cloud.addColorStop(0.5, `rgb(${item.tint} / ${(thick * 0.45).toFixed(3)})`);
    cloud.addColorStop(1, `rgb(${item.tint} / 0)`);
    pen.globalAlpha = 1;
    pen.save();
    pen.translate(x, y);
    // Taller than wide and leaning with the draught: a wisp, not a ball.
    pen.rotate(Math.cos(item.phase + item.age * 2.4) * 0.35);
    pen.scale(0.7, 1.5);
    pen.fillStyle = cloud;
    pen.fillRect(-r, -r, r * 2, r * 2);
    pen.restore();
  };

  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    hot -= dt;
    if (hot > 0 && now - looked > 250) {
      looked = now;
      lines = selectedLines();
    }
    if (hot > 0 && lines.length) {
      const width = lines.reduce((sum, line) => sum + line.width, 0);
      // Strong at first, then it dies down.
      due += dt * Math.min(26, 7 + width / 45) * Math.min(1, 0.25 + hot / HOT);
      for (; due >= 1; due--) if (puffs.length < MOST) puff();
    }
    const moved = window.scrollY - scrolled;
    scrolled = window.scrollY;
    const pen = canvas?.getContext("2d");
    pen?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    puffs = puffs.filter((item) => (item.age += dt) < item.life);
    for (const item of puffs) {
      item.y -= moved;
      if (pen) paint(pen, item);
    }
    if (puffs.length || (hot > 0 && lines.length)) frame = requestAnimationFrame(step);
    else stop();
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    puffs = [];
    canvas?.remove();
    canvas = null;
  };

  const onSelect = () => {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) {
      // Nothing new, but what is in the air may drift away.
      hot = 0;
      return;
    }
    hot = HOT;
    if (frame) return;
    lines = selectedLines();
    if (!lines.length) return;
    canvas = document.createElement("canvas");
    canvas.className = "steam";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    fit();
    last = looked = performance.now();
    scrolled = window.scrollY;
    due = 1;
    frame = requestAnimationFrame(step);
  };

  document.addEventListener("selectionchange", onSelect);
  window.addEventListener("resize", fit);
  return () => {
    document.removeEventListener("selectionchange", onSelect);
    window.removeEventListener("resize", fit);
    stop();
  };
}

/** The selected pieces of text that are on the screen, line by line. */
function selectedLines(): Line[] {
  const selection = document.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return [];
  const range = selection.getRangeAt(0);
  const root = range.commonAncestorContainer;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: Line[] = [];
  let node: Node | null = root.nodeType === Node.TEXT_NODE ? root : walker.nextNode();
  for (let looked = 0; node && looked < 600 && found.length < 60; looked++, node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || !node.textContent?.trim() || !range.intersectsNode(node)) continue;
    const part = document.createRange();
    part.selectNodeContents(node);
    if (node === range.startContainer) part.setStart(node, range.startOffset);
    if (node === range.endContainer) part.setEnd(node, range.endOffset);
    for (const box of part.getClientRects()) {
      if (box.width < 3 || box.bottom < 0 || box.top > window.innerHeight) continue;
      found.push({ x: box.left, y: box.top + box.height * 0.3, width: box.width, pale: onPale(parent) });
    }
  }
  return found;
}

/** White steam would not show on cream or white, so there it is a faint green. */
function onPale(element: HTMLElement) {
  for (let at: HTMLElement | null = element; at; at = at.parentElement) {
    const [r, g, b, a = 1] = (getComputedStyle(at).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (a > 0.5 && r !== undefined) return r > 235 && g > 225 && b > 200;
  }
  return false;
}
