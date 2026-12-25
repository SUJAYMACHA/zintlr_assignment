/**
 * Positions a popover next to its trigger, opening towards the middle of the
 * screen so it can't run off an edge. Popovers render above the whole page, so
 * the scrolling table can't cut them off.
 */
export function placeNear(trigger: HTMLElement, popover: HTMLElement) {
  const box = trigger.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const isRight = box.left > clientWidth / 2;
  const isLow = box.bottom > clientHeight * 0.7;
  const gap = 6;

  Object.assign(popover.style, {
    left: isRight ? "auto" : `${box.left}px`,
    right: isRight ? `${clientWidth - box.right}px` : "auto",
    top: isLow ? "auto" : `${box.bottom + gap}px`,
    bottom: isLow ? `${clientHeight - box.top + gap}px` : "auto",
  });
}
