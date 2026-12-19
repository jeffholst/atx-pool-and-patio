/**
 * Make links to a section (e.g. https://atxpoolandpatio.com/#free-quote) open at that
 * section. The browser tries to jump to the #id while it parses the HTML, before React
 * has rendered anything, finds no such element, and doesn't try again.
 *
 * The same applies on reload: the browser's own scroll restoration also runs before
 * the content exists, so a reload of /#free-quote lands back on the section.
 *
 * Call once after the app's first render. It jumps to the section, then keeps it lined
 * up for a moment while fonts and images above it finish loading and shift the layout,
 * and stops as soon as the visitor scrolls, taps or presses a key themselves.
 */
const SETTLE_MS = 2500;
const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;

export function scrollToHashOnLoad(): void {
  let id: string;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return; // malformed address like /#%E0: just load normally
  }
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;

  // 'instant' overrides the page's smooth scrolling: a long animated scroll on arrival
  // is slow, and fights the layout settling underneath it.
  const align = () => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });

  let stopped = false;
  const observer = new ResizeObserver(() => !stopped && align());
  const stop = () => {
    if (stopped) return;
    stopped = true;
    observer.disconnect();
    USER_INPUT.forEach((type) => window.removeEventListener(type, stop));
  };

  align();
  observer.observe(document.body);
  USER_INPUT.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  window.setTimeout(stop, SETTLE_MS);
}
