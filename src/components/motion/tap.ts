/** A finger cannot hover, so on a touch screen the words of a button roll when it is tapped. */
export function rollOnTap() {
  let finger = false;
  const onDown = (event: PointerEvent) => {
    finger = event.pointerType !== "mouse";
  };
  const onClick = (event: MouseEvent) => {
    if (!finger || event.detail === 0 || !(event.target instanceof Element)) return;
    const words = event.target.closest("a, button, label")?.querySelectorAll(".roll > span") ?? [];
    for (const word of words) {
      // It ends on the copy, which looks just like the start, so nothing has to roll back.
      word.animate([{ translate: "0 0" }, { translate: "0 -100%" }], { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  };
  document.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("pointerdown", onDown);
    document.removeEventListener("click", onClick);
  };
}
