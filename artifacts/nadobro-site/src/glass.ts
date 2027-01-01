/* Liquid glass. Every element with data-glass bends what is behind it at its rounded edge, the way a thick lens does.
   Chromium can run an SVG filter on the backdrop, so there the bend is real. Safari and Firefox cannot: they keep the
   blur, tint and light edge from the stylesheet, and nothing here runs. Phones keep that simpler glass too, because
   bending the page while it scrolls doubles the drawing work. */

import { still } from './motion';

const NS = 'http://www.w3.org/2000/svg';
const bends = 'userAgentData' in navigator && CSS.supports('backdrop-filter', 'blur(1px)') && !matchMedia('(pointer: coarse)').matches;
let defs: SVGSVGElement | null = null;
let count = 0;

/** A picture whose red and green say how far each pixel looks sideways and up: strong at the rim, none in the middle. */
const map = (w: number, h: number, r: number, rim: number) => {
  const k = Math.min(1, 420 / Math.max(w, h));
  const cw = Math.max(2, Math.round(w * k));
  const ch = Math.max(2, Math.round(h * k));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(cw, ch);
  const hw = w / 2;
  const hh = h / 2;
  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      const x = (i + 0.5) / k - hw;
      const y = (j + 0.5) / k - hh;
      const qx = Math.abs(x) - (hw - r);
      const qy = Math.abs(y) - (hh - r);
      const inside = -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        nx = (Math.sign(x) * qx) / len;
        ny = (Math.sign(y) * qy) / len;
      } else if (qx > qy) nx = Math.sign(x);
      else ny = Math.sign(y);
      const u = Math.min(1, Math.max(0, inside / rim));
      const bend = inside < 0 ? 0 : (1 - Math.sqrt(1 - (1 - u) ** 2)) ** 0.9;
      const o = (j * cw + i) * 4;
      image.data[o] = 128 - nx * bend * 127;
      image.data[o + 1] = 128 - ny * bend * 127;
      image.data[o + 2] = 128;
      image.data[o + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
};

const node = (name: string, attrs: Record<string, string | number>) => {
  const el = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  return el;
};

const lens = (el: HTMLElement) => {
  const id = `lens-${++count}`;
  let filter: Element | null = null;
  let size = '';
  const lay = () => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (w < 8 || h < 8 || `${w}x${h}` === size) return;
    size = `${w}x${h}`;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const depth = Number(el.dataset.glass) || 46;
    const blur = Number(el.dataset.blur ?? 2);
    const next = node('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
    const image = node('feImage', { x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
    image.setAttribute('href', map(w, h, r, Math.min(26, h * 0.42)));
    next.append(image, node('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'soft' }));
    // red, green and blue bend by slightly different amounts, which gives the thin colour fringe of real glass
    const channel = (name: string, scale: number, row: string) => {
      next.append(
        node('feDisplacementMap', { in: 'soft', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G', result: `${name}0` }),
        node('feColorMatrix', { in: `${name}0`, type: 'matrix', values: row, result: name }),
      );
    };
    channel('red', depth * 1.12, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0');
    channel('green', depth, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0');
    channel('blue', depth * 0.88, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0');
    next.append(node('feBlend', { in: 'red', in2: 'green', mode: 'screen', result: 'two' }), node('feBlend', { in: 'two', in2: 'blue', mode: 'screen' }));
    if (filter) filter.replaceWith(next);
    else defs!.append(next);
    filter = next;
    el.style.setProperty('--lens', `url(#${id})`);
    el.classList.add('is-lens');
  };
  let wait = 0;
  new ResizeObserver(() => {
    clearTimeout(wait);
    wait = window.setTimeout(lay, size ? 160 : 0);
  }).observe(el);
};

export const startGlass = (root: ParentNode = document) => {
  if (!bends) return;
  if (!defs) {
    defs = document.createElementNS(NS, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.style.position = 'absolute';
    document.body.append(defs);
  }
  root.querySelectorAll<HTMLElement>('[data-glass]').forEach(lens);
};

/** The light on the edge: it follows the pointer, and on a phone it travels round the glass as the page is scrolled. */
export const startLight = () => {
  const all = [...document.querySelectorAll<HTMLElement>('.glass')];
  const turn = (el: HTMLElement, angle: number) => el.style.setProperty('--light', `${Math.round(angle)}deg`);
  let queued = false;
  const soon = (draw: () => void) => {
    if (queued || still()) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', ({ clientX, clientY }) => soon(() => {
      // measured first and written after, so the page is laid out once at most
      const angles = all.map((el) => {
        const box = el.getBoundingClientRect();
        return (Math.atan2(clientY - box.top - box.height / 2, clientX - box.left - box.width / 2) * 180) / Math.PI + 90;
      });
      all.forEach((el, i) => turn(el, angles[i]!));
    }), { passive: true });
  } else addEventListener('scroll', () => soon(() => all.forEach((el) => turn(el, 320 + scrollY * 0.3))), { passive: true });
};
