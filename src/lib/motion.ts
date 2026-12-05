// Site-wide motion: scroll reveals, numbers that count up, and gentle parallax.
// Markup opts in with data attributes (see global.css). Respects "reduce motion".

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts a number up from zero, formatted for the page's language. */
function count(el: HTMLElement) {
  const to = Number(el.dataset.count);
  const dec = Number(el.dataset.dec ?? 0);
  const lang = document.documentElement.lang || 'es';
  const fmt = (n: number) => n.toLocaleString(lang, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  if (still || !Number.isFinite(to)) { el.textContent = fmt(to); return; }
  const dur = 1800, t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur);
    el.textContent = fmt(to * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initMotion(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((g) => {
    const step = Number(g.dataset.stagger) || 90;
    [...g.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--d', String(i * step)));
  });
  root.querySelectorAll<HTMLElement>('[data-delay]').forEach((el) => el.style.setProperty('--d', el.dataset.delay!));

  // A fully clipped element counts as invisible to the browser, so clip reveals are watched through their parent.
  const proxy = new Map<Element, HTMLElement[]>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const el of proxy.get(e.target) ?? [e.target as HTMLElement]) {
        el.classList.add('in');
        if (el.dataset.count !== undefined) count(el);
        el.querySelectorAll<HTMLElement>('[data-count]').forEach(count);
      }
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  root.querySelectorAll<HTMLElement>('[data-reveal], [data-stagger], [data-bar], [data-count]:not([data-reveal] [data-count], [data-stagger] [data-count])').forEach((el) => {
    const watch = el.dataset.reveal === 'clip' && el.parentElement ? el.parentElement : el;
    if (watch !== el) proxy.set(watch, [...(proxy.get(watch) ?? []), el]);
    io.observe(watch);
  });

  // Parallax: data-parallax="0.12" moves the element at 12% of the scroll speed, relative to the viewport centre.
  const items = [...root.querySelectorAll<HTMLElement>('[data-parallax]')];
  if (still || !items.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    for (const el of items) {
      const r = (el.parentElement ?? el).getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const off = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.parallax);
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}
