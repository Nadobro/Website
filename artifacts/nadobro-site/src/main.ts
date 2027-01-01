import { BotDrawing, readInk } from './draw';
import { startGlass, startLight } from './glass';
import { startHaptics, tick } from './haptic';
import { along, arrive, move, onWake, startPause, still } from './motion';
import { markets } from './nado';
import type { Bot } from './sim';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const bound = (x: number) => Math.min(1, Math.max(0, x));

// Safari can run this before the stylesheet is there, and then every colour and size reads as nothing
const styled = () => getComputedStyle(root).getPropertyValue('--fg').trim() !== '';
for (let tries = 0; !styled() && tries < 300; tries++) await new Promise((next) => setTimeout(next, 30));

startPause($('#motion'));
readInk();

/* ---- the first screen: the launch film, silent until somebody asks for the sound ---- */
const startFilm = () => {
  const film = $('#film');
  const video = $<HTMLVideoElement>('#film video');
  const watch = $<HTMLButtonElement>('#watch');
  let loud = false; // the visitor pressed the button: from then on the film is theirs
  let seen = false;
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const play = () => void video.play().catch(() => {}); // the browser may refuse, and then the still picture stays
  const look = () => {
    if (loud) return;
    if (seen && !still() && !saving && !document.hidden) play();
    else video.pause();
  };
  video.controls = false; // they are in the page for visitors without JavaScript
  video.muted = true;
  video.loop = true;
  video.addEventListener('playing', () => film.classList.add('film--on'));
  // no file could be read: a picture without a button is better than a button that does nothing
  const fail = () => {
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) film.classList.add('film--off');
  };
  video.addEventListener('error', fail);
  $('#film source').addEventListener('error', () => setTimeout(fail));
  watch.addEventListener('click', () => {
    loud = true;
    film.classList.add('film--loud');
    // it starts again from the first word, so this is the moment to change to the sharp file on a large screen
    if (innerWidth > 760) video.src = `${import.meta.env.BASE_URL}media/bro-chat-1080.mp4`;
    else if (video.readyState) video.currentTime = 0;
    video.loop = false;
    video.muted = false;
    video.controls = true;
    play();
    video.focus({ preventScroll: true });
  });
  // the button that stops all motion stops the film too, also after it was given its sound
  $('#motion').addEventListener('click', () => still() && video.pause());
  const start = () => {
    new IntersectionObserver(([entry]) => {
      seen = entry!.isIntersecting;
      if (loud && !seen) video.pause();
      look();
    }, { threshold: 0.25 }).observe(film);
    onWake(look);
  };
  // the page comes first
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
};

/* ---- the rows of markets ---- */
const startRows = () => {
  $$('.rows ul').forEach((row, n) => {
    const items = [...row.children];
    for (const item of items) {
      const copy = item.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      row.append(copy);
    }
    let x = 0;
    let round = 0;
    new ResizeObserver(() => (round = (row.children[items.length] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft)).observe(row);
    // the second row runs the other way
    move(row, (dt) => {
      if (!round) return;
      x = (x + dt * 34) % round;
      row.style.transform = `translate3d(${n ? x - round : -x}px, 0, 0)`;
    });
  });
  markets().then(
    ({ futures, spot }) => ($('#count').textContent = `${futures} futures and ${spot} spot markets are open on Nado right now.`),
    () => {}, // Nado did not answer: the line stays without a number
  );
};

/* ---- the number rolls into place once ---- */
const startVolume = () => {
  const el = $('#volume');
  const words = el.textContent!;
  const show = document.createElement('span');
  show.setAttribute('aria-hidden', 'true');
  const wheels: [HTMLElement, number][] = [];
  for (const sign of words) {
    if (!/\d/.test(sign)) {
      show.append(sign);
      continue;
    }
    const digit = document.createElement('span');
    digit.className = 'digit';
    digit.style.setProperty('--d', String(wheels.length));
    const size = document.createElement('b');
    size.textContent = sign;
    const wheel = document.createElement('i');
    const turns = Number(sign) || 10;
    for (let k = 0; k <= turns; k++) {
      const face = document.createElement('span');
      face.textContent = String(k % 10);
      wheel.append(face);
    }
    digit.append(size, wheel);
    show.append(digit);
    wheels.push([wheel, turns]);
  }
  const spoken = document.createElement('span');
  spoken.className = 'hush';
  spoken.textContent = words;
  el.replaceChildren(spoken, show);
  const roll = () => wheels.forEach(([wheel, turns]) => (wheel.style.transform = `translateY(${-1.05 * turns}em)`));
  if (still()) roll();
  else arrive(el, () => requestAnimationFrame(roll), '0px');
};

/* ---- the six bots ---- */
const startBots = () => {
  const list = $('.bots__list');
  const tabs = $$<HTMLButtonElement>('.bots__list button');
  const canvas = $<HTMLCanvasElement>('#plot');
  const drawing = new BotDrawing(canvas);
  const STAY = 9;
  let on = 0;
  let t = 0;
  let auto = true;
  const show = (i: number) => {
    on = i;
    t = 0;
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-selected', String(k === i));
      tab.tabIndex = k === i ? 0 : -1;
      tab.style.setProperty('--run', k === i && !auto ? '1' : '0');
      $(`#${tab.getAttribute('aria-controls')!}`).classList.toggle('on', k === i);
    });
    const tab = tabs[i]!;
    // on a narrow screen the row of names slides, and only that row
    if (list.scrollWidth > list.clientWidth + 1) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: still() ? 'instant' : 'smooth' });
    drawing.show(tab.dataset.bot as Bot);
  };
  // once the visitor chooses, the choice stays
  const choose = (i: number) => {
    auto = false;
    show(i);
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => choose(i)));
  list.addEventListener('keydown', (event) => {
    const { code } = event as KeyboardEvent;
    const next = { ArrowDown: on + 1, ArrowRight: on + 1, ArrowUp: on - 1, ArrowLeft: on - 1, Home: 0, End: tabs.length - 1 }[code];
    if (next === undefined) return;
    event.preventDefault();
    choose((next + tabs.length) % tabs.length);
    tabs[on]!.focus({ preventScroll: true });
  });
  list.addEventListener('focusin', () => (auto = auto && !list.matches(':has(:focus-visible)')));
  show(0);
  new ResizeObserver(() => drawing.draw()).observe(canvas);
  move($('.bots__panel'), (dt) => {
    drawing.step(dt);
    if (!auto) return;
    t += dt;
    if (t > STAY) show((on + 1) % tabs.length);
    else tabs[on]!.style.setProperty('--run', String(t / STAY));
  });
  return drawing;
};

/* ---- the last words light up on the way down ---- */
const startLast = () => {
  const h2 = $('#last');
  const words = h2.textContent!.split(' ').map((word, i, all) => {
    const span = document.createElement('span');
    span.textContent = word;
    if (i === all.length - 1) span.className = 'last';
    return span;
  });
  h2.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
  along(h2, (share) => {
    const lit = still() ? words.length : Math.ceil(bound((share - 0.14) / 0.26) * words.length);
    words.forEach((word, i) => word.classList.toggle('lit', i < lit));
  });
};

/* ---- the light and dark themes ---- */
const startTheme = (redraw: () => void) => {
  const button = $<HTMLButtonElement>('#theme');
  const name = () => button.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to the dark theme' : 'Switch to the light theme');
  name();
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const turn = () => {
      root.dataset.theme = next;
      $<HTMLMetaElement>('meta[name="theme-color"]').content = next === 'light' ? '#fafafa' : '#101318';
      readInk();
      redraw();
      name();
    };
    try {
      localStorage.setItem('nadobro-theme', next);
    } catch {
      /* storage is off: the choice lasts for this visit */
    }
    if (document.startViewTransition && !still()) document.startViewTransition(turn);
    else turn();
  });
};

const startBar = () => {
  let queued = false;
  const read = () => {
    queued = false;
    const far = root.scrollHeight - innerHeight;
    root.style.setProperty('--read', far > 0 ? bound(scrollY / far).toFixed(4) : '0');
  };
  const ask = () => {
    if (!queued) requestAnimationFrame(read);
    queued = true;
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();
};

startFilm();
startRows();
startVolume();
const bots = startBots();
startLast();
startTheme(() => {
  bots.draw();
});
startBar();
$$('[data-in]').forEach((el) => arrive(el, () => el.classList.add('in')));
if (matchMedia('(hover: hover)').matches) {
  for (const panel of $$('.panel')) {
    panel.addEventListener('pointermove', (event) => {
      const box = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${event.clientX - box.left}px`);
      panel.style.setProperty('--my', `${event.clientY - box.top}px`);
    }, { passive: true });
  }
}
// a card that settles in the row gives a small tick, as a wheel does
// (a phone refuses to vibrate before the first touch, and the row also settles once by itself when the page opens)
for (const row of $$('.runs__row, .phones')) row.addEventListener('scrollsnapchange', () => navigator.userActivation?.hasBeenActive && tick());
startHaptics();
startGlass();
startLight();
root.classList.add('up');
