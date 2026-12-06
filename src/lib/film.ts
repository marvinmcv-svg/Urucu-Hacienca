// Shared helpers for the home page films.
// Decoding is the main cost on phones, so a film plays only while it can be seen.
//
// Films must start reliably on a first visit, on any phone:
// - Only an explicit "save data" request keeps them as still covers. Connection-speed guesses are not used:
//   phones on mobile data often report "3g" while streaming video perfectly well.
// - If the browser refuses to autoplay (iPhone Low Power Mode, some data savers) or a start is interrupted
//   while the file loads, the film is tried again as soon as it has data and again on the visitor's first
//   touch, scroll or key press, which browsers always accept.

const pending = new WeakSet<HTMLVideoElement>();
const wanted = new Set<HTMLVideoElement>();

/** True when the visitor asked to save data: films then stay as their still cover image. */
export const lean = (() => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !!c && c.saveData === true;
})();

function start(v: HTMLVideoElement) {
  if (!v.paused || pending.has(v) || !wanted.has(v)) return;
  if (v.preload === 'none') v.preload = 'auto';
  // A film that never began loading (some browsers stay idle after preload="none") is nudged once.
  if (v.networkState === HTMLMediaElement.NETWORK_EMPTY || (v.readyState === 0 && v.networkState === HTMLMediaElement.NETWORK_IDLE && !v.dataset.loaded)) {
    v.dataset.loaded = '';
    v.load();
  }
  pending.add(v);
  v.play().catch(() => {}).finally(() => pending.delete(v));
}

function hook(v: HTMLVideoElement) {
  if (v.dataset.hooked !== undefined) return;
  v.dataset.hooked = '';
  // Retry once the file has data: a play() call made too early can be dropped.
  for (const ev of ['loadeddata', 'canplay']) v.addEventListener(ev, () => start(v));
  // A stall on a weak connection: ask again when it can continue.
  v.addEventListener('stalled', () => { if (wanted.has(v) && v.paused) setTimeout(() => start(v), 1500); });
}

// The first interaction unlocks playback everywhere, so retry every film that should be playing.
const unlock = () => wanted.forEach(start);
for (const ev of ['pointerdown', 'touchend', 'keydown', 'scroll']) addEventListener(ev, unlock, { passive: true, capture: true });

/** Play or pause a film; starts loading it the first time it is wanted. */
export function want(v: HTMLVideoElement, on: boolean) {
  if (on && lean) return;
  hook(v);
  if (on) {
    wanted.add(v);
    start(v);
  } else {
    wanted.delete(v);
    if (!v.paused) v.pause();
  }
}

/** Start fetching a film ahead of time without playing it. */
export function warm(v: HTMLVideoElement) {
  if (lean) return;
  if (v.preload === 'none') v.preload = 'auto';
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The split desktop layout: wide and landscape. Portrait tablets get the phone layout. */
export const DESKTOP = '(min-width: 64rem) and (orientation: landscape)';
