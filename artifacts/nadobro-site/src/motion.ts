/* One clock for everything that moves by itself. A drawing runs only while it is on the screen, and the pause button,
   a hidden tab or the visitor's "reduce motion" setting stops them all. */

interface Mover {
  el: Element;
  seen: boolean;
  step: (dt: number) => void;
}

const root = document.documentElement;
const less = matchMedia('(prefers-reduced-motion: reduce)');
const movers: Mover[] = [];
const looks: (() => void)[] = [];
let paused = false;
let frame = 0;
let last = 0;

export const still = () => paused || less.matches;

const tick = (now: number) => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  let any = false;
  for (const mover of movers) {
    if (!mover.seen) continue;
    any = true;
    mover.step(dt);
  }
  frame = any && !still() && !document.hidden ? requestAnimationFrame(tick) : 0;
};
const wake = () => {
  for (const look of looks) look();
  if (frame || still() || document.hidden) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
};

const watch = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) for (const mover of movers) if (mover.el === entry.target) mover.seen = entry.isIntersecting;
    wake();
  },
  { rootMargin: '80px 0px' },
);

/** Calls `step` with the seconds since the last frame, for as long as `el` is near the screen. */
export const move = (el: Element, step: (dt: number) => void) => {
  movers.push({ el, seen: false, step });
  watch.observe(el);
};

/** Calls `look` whenever motion may have to start or stop: the pause button, the "reduce motion" setting, a hidden tab. */
export const onWake = (look: () => void) => {
  looks.push(look);
  look();
};

export const startPause = (button: HTMLButtonElement) => {
  const set = (on: boolean) => {
    paused = on;
    root.classList.toggle('paused', on);
    button.setAttribute('aria-pressed', String(on));
    wake();
  };
  let saved = false;
  try {
    saved = localStorage.getItem('nadobro-motion') === 'off';
  } catch {
    /* storage is off: nothing is remembered */
  }
  set(saved);
  button.addEventListener('click', () => {
    set(!paused);
    try {
      localStorage.setItem('nadobro-motion', paused ? 'off' : 'on');
    } catch {
      /* as above */
    }
  });
  document.addEventListener('visibilitychange', wake);
  less.addEventListener('change', wake);
};

/** Calls `show` once, the first time `el` comes up into the screen. */
export const arrive = (el: Element, show: () => void, margin = '0px 0px -6% 0px') => {
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      show();
    },
    { rootMargin: margin },
  );
  seen.observe(el);
};

/** Calls `at` with how far `el` has come up the screen: 0 when its top enters at the bottom, 1 when its bottom leaves at the top. */
export const along = (el: Element, at: (share: number) => void) => {
  let queued = false;
  const read = () => {
    queued = false;
    const box = el.getBoundingClientRect();
    if (box.bottom < -100 || box.top > innerHeight + 100) return;
    at(Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height))));
  };
  const ask = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(read);
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();
};
