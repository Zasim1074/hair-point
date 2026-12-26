const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Phones: while the panel is stuck under the nav, scrolling the page moves the cards sideways, and
 * swiping the cards sideways moves the page, so the two never disagree. The page itself always
 * scrolls natively. Where the CSS does not pin the panel, this does nothing.
 *
 * `wrap` is the tall wrapper: its first child is the sticky panel, and the spare height is the distance
 * the cards travel.
 */
export function pinRail(wrap: HTMLElement, cards: HTMLElement) {
  const panel = wrap.firstElementChild as HTMLElement;
  // Card positions at the start and end of the pin. They only differ from "first" and "last" when
  // someone has swiped the cards before the panel stuck, so that nothing jumps when it does.
  let from = 0, to = Infinity;
  // Positions written here, to tell our own scroll events from the visitor's.
  let wroteLeft = -1, wroteTop = -1;

  const measure = () => {
    const style = getComputedStyle(panel), travel = wrap.offsetHeight - panel.offsetHeight;
    if (style.position !== "sticky" || travel < 1) return null;
    return { start: wrap.getBoundingClientRect().top + scrollY - parseFloat(style.top), travel, max: cards.scrollWidth - cards.clientWidth };
  };

  const onPage = () => {
    if (Math.abs(scrollY - wroteTop) < 1.5) return;
    const m = measure();
    if (!m) return;
    const t = clamp((scrollY - m.start) / m.travel, 0, 1), end = Math.min(to, m.max);
    cards.scrollLeft = from + t * (end - from);
    wroteLeft = cards.scrollLeft;
    wroteTop = -1;
    if (t === 0) to = Infinity;
    if (t === 1) from = 0;
  };

  const onCards = () => {
    const left = cards.scrollLeft;
    if (Math.abs(left - wroteLeft) < 1.5) return;
    const m = measure();
    if (!m) return;
    wroteLeft = -1;
    if (scrollY <= m.start) from = left;
    else if (scrollY >= m.start + m.travel) to = left;
    else {
      from = Math.min(from, left);
      to = Math.max(Math.min(to, m.max), left);
      scrollTo({ top: m.start + ((left - from) / (to - from || 1)) * m.travel, behavior: "instant" });
      wroteTop = scrollY;
    }
  };

  /** Back to the first card, for when the filter changes. */
  const toStart = () => {
    from = 0;
    to = Infinity;
    cards.scrollLeft = wroteLeft = 0;
    const m = measure();
    if (m && scrollY > m.start) scrollTo({ top: m.start, behavior: "instant" });
  };

  onPage();
  addEventListener("scroll", onPage, { passive: true });
  addEventListener("resize", onPage);
  cards.addEventListener("scroll", onCards, { passive: true });
  return {
    toStart,
    stop() {
      removeEventListener("scroll", onPage);
      removeEventListener("resize", onPage);
      cards.removeEventListener("scroll", onCards);
    },
  };
}
