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
  if (typeof navigator.vibrate === 'function') navigator.vibrate(kind === 'firm' ? 16 : 7);
  else if ('ontouchend' in document) appleTick();
};

/** Links and buttons tick when pressed. */
export const startHaptics = () => {
  document.addEventListener('click', (event) => {
    const hit = (event.target as Element | null)?.closest?.('a, button, summary');
    if (hit && !hit.closest('.tick')) tick(hit.matches('.btn') ? 'firm' : 'light');
  });
};
