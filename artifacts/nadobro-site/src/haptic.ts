/* Haptics: a short tick in the hand when something on the page is pressed, switched or slid past a step.
   Android phones have a vibration call. iPhones do not give one to web pages, but Safari ticks when a switch is
   flipped, so a hidden switch is flipped instead. Computers do nothing here and show the press by moving. */

const coarse = matchMedia('(pointer: coarse)').matches;
let flip: HTMLLabelElement | null = null;

const appleTick = () => {
  if (!flip) {
    flip = document.createElement('label');
    flip.className = 'tick';
    flip.setAttribute('aria-hidden', 'true');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.tabIndex = -1;
    input.setAttribute('switch', '');
    flip.append(input);
    document.body.append(flip);
  }
  flip.click();
};

export const tick = (kind: 'light' | 'firm' = 'light') => {
  if (!coarse) return;
  // the motor in many phones does not get going in less than about 10 ms
  if (typeof navigator.vibrate === 'function') navigator.vibrate(kind === 'firm' ? 22 : 12);
  else if ('ontouchend' in document) appleTick();
};

/** Links and buttons tick when pressed. */
export const startHaptics = () => {
  // Safari on the iPhone shows a press (:active) only on a page that listens for touches
  document.addEventListener('touchstart', () => {}, { passive: true });
  document.addEventListener('click', (event) => {
    const hit = (event.target as Element | null)?.closest?.('a, button, summary');
    if (hit && !hit.closest('.tick')) tick(hit.matches('.btn') ? 'firm' : 'light');
  });
};

/** A row that is slid by hand ticks each time another card comes to the front, as a wheel does. */
export const tickRow = (row: HTMLElement) => {
  let on = 0;
  let queued = false;
  row.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const cards = [...row.children] as HTMLElement[];
      const far = cards.map((card) => Math.abs(card.offsetLeft - cards[0]!.offsetLeft - row.scrollLeft));
      const now = row.scrollLeft >= row.scrollWidth - row.clientWidth - 2 ? cards.length - 1 : far.indexOf(Math.min(...far));
      if (now === on) return;
      on = now;
      // a phone refuses to vibrate before the first touch
      if (navigator.userActivation?.hasBeenActive) tick();
    });
  }, { passive: true });
};
