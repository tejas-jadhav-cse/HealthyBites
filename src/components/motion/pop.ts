const SVG = "http://www.w3.org/2000/svg";
const SPLINTERS = 7;
const LASTS = 450;

/** A small burst of the button's splinters wherever someone clicks or taps, gone in half a second. */
export function popOnClick() {
  const onClick = (event: MouseEvent) => {
    // Enter and Space also count as a click, but have no place on the screen.
    if (event.detail === 0 || !(event.target instanceof Element)) return;
    const light = event.target.closest("[data-light], .site-panel, .site-header") !== null;
    pop(event.clientX, event.clientY, light ? ["night", "yellow"] : ["yellow", "lime"]);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}

export function pop(x: number, y: number, colours: string[]) {
  const burst = document.createElementNS(SVG, "svg");
  burst.setAttribute("class", "click-pop");
  burst.setAttribute("aria-hidden", "true");
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  const turn = Math.random() * 360;
  for (let i = 0; i < SPLINTERS; i++) {
    const long = i % 2 ? 11 : 16;
    const arm = document.createElementNS(SVG, "g");
    arm.setAttribute("transform", `rotate(${turn + (i * 360) / SPLINTERS})`);
    const splinter = document.createElementNS(SVG, "polygon");
    // A point towards the click, fat at the far end, like the sparks on the buttons.
    splinter.setAttribute("points", `0 0 -3 ${-long} 3 ${-long - 2}`);
    splinter.style.fill = `var(--color-${colours[i % colours.length]})`;
    arm.append(splinter);
    burst.append(arm);
    splinter.animate(
      [
        { transform: "translateY(-5px) scale(0)", opacity: 1 },
        { transform: "translateY(-13px) scale(1)", opacity: 1, offset: 0.45 },
        { transform: "translateY(-24px) scale(0.5)", opacity: 0 },
      ],
      { duration: LASTS, easing: "cubic-bezier(0.165, 0.84, 0.44, 1)", fill: "both" },
    );
  }
  document.body.append(burst);
  window.setTimeout(() => burst.remove(), LASTS);
}
