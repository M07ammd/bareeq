/** Where an element stands on the page. Not its place on screen: sections move while they scroll in. */
export function place(el: HTMLElement) {
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
  return { top, bottom: top + el.offsetHeight, mid: top + el.offsetHeight / 2 };
}
