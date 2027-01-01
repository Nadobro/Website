/* The two drawings: the six bots on a made-up price (rules in sim.ts), and a copied trade. */
import { DT, Sim, marketFor, type Bot } from './sim';

interface Ink {
  fg: string;
  soft: string;
  cyan: string;
  card: string;
}
let ink: Ink;
/** Reads the colours of the theme that is on. */
export const readInk = () => {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  ink = { fg: get('--fg'), soft: get('--soft'), cyan: get('--cyan-text'), card: get('--card') };
};

/** Clears the canvas, sized for the screen it is on. Null while it is not laid out. */
const sheet = (canvas: HTMLCanvasElement) => {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return null;
  const ratio = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return { ctx, w, h };
};

const SPEED = 46; // px for one second of made-up time
/* The price in the middle of the drawing, and how much of the height a price move of 1 takes: a calm market is drawn larger. */
const VIEW: Record<Bot, [number, number]> = { grid: [0.5, 1.15], rgrid: [0.5, 0.86], dgrid: [0.52, 0.86], mid: [0.5, 2.6], vol: [0.5, 2], dn: [0.5, 1.15] };

export class BotDrawing {
  private sim!: Sim;
  private bot!: Bot;
  private left = 0;

  constructor(private canvas: HTMLCanvasElement) {}

  show(bot: Bot) {
    this.bot = bot;
    // Delta Neutral trades once, at the start, so that start has to be on the screen
    this.sim = new Sim(bot, marketFor(bot)).run(bot === 'dn' ? 5 : 18);
    this.draw();
  }

  step(dt: number) {
    this.left += dt;
    while (this.left >= DT) {
      this.sim.step();
      this.left -= DT;
    }
    if (this.sim.orders.length > 300) this.sim.trim(this.sim.t - 30);
    this.draw();
  }

  draw() {
    const page = sheet(this.canvas);
    if (!page) return;
    const { ctx, w, h } = page;
    const { sim } = this;
    const now = w * 0.74;
    const X = (t: number) => now - (sim.t + this.left - t) * SPEED;
    const [usual, zoom] = VIEW[this.bot];
    const middle = this.bot === 'dn' && sim.hedged ? sim.entry : usual;
    const Y = (price: number) => h / 2 + (middle - price) * h * zoom;
    const from = Math.max(0, sim.path.length - Math.ceil((now / SPEED + 0.5) / DT));
    const time = (i: number) => sim.t - (sim.path.length - 1 - i) * DT;
    const line = (y: (price: number) => number, start = from) => {
      ctx.beginPath();
      for (let i = start; i < sim.path.length; i++) ctx.lineTo(X(time(i)), Y(y(sim.path[i]!)));
      ctx.stroke();
    };
    const mark = (x: number, y: number, side: 'buy' | 'sell', age: number) => {
      const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.6 : 1;
      ctx.beginPath();
      ctx.arc(x, y, 6 * pop, 0, Math.PI * 2);
      ctx.fillStyle = side === 'buy' ? ink.cyan : ink.card;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = side === 'buy' ? ink.card : ink.cyan;
      ctx.stroke();
    };

    if (this.bot === 'dn') {
      // the coin follows the price, the short does the opposite, and the two together stay level
      const start = Math.max(from, sim.fills.length ? sim.path.length - 1 - Math.round((sim.t - sim.fills[0]!.t) / DT) : sim.path.length);
      ctx.strokeStyle = ink.fg;
      ctx.lineWidth = 2.5;
      line((p) => p);
      if (sim.hedged) {
        ctx.strokeStyle = ink.soft;
        line((p) => 2 * sim.entry - p, start);
        ctx.strokeStyle = ink.cyan;
        ctx.lineWidth = 3.5;
        line(() => sim.entry, start);
        for (const t of sim.funding) {
          const x = X(t);
          if (x < 0) continue;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, Y(sim.entry) - 8);
          ctx.lineTo(x, Y(sim.entry) + 8);
          ctx.stroke();
        }
        ctx.font = `500 13.5px ${getComputedStyle(this.canvas).fontFamily}`;
        ctx.textBaseline = 'middle';
        const name = (words: string, price: number, colour: string) => {
          ctx.fillStyle = colour;
          ctx.fillText(words, now + 12, Y(price));
        };
        // the three names never sit on each other, even when the lines meet
        const gap = Math.max(20 / (h * zoom), Math.abs(sim.price - sim.entry)) * (sim.price < sim.entry ? -1 : 1);
        name('Coin', sim.entry + gap, ink.fg);
        name('Short', sim.entry - gap, ink.soft);
        name('Together', sim.entry, ink.cyan);
        const t = sim.fills[0]?.t;
        if (t !== undefined) {
          mark(X(t) - 8, Y(sim.entry), 'buy', sim.t - t);
          mark(X(t) + 8, Y(sim.entry), 'sell', sim.t - t);
        }
      }
      return;
    }

    // orders: a line for one that rests in the book, dashes for one that waits for the price, dots for the stop
    ctx.strokeStyle = ink.soft;
    ctx.lineWidth = 1.5;
    for (const order of sim.orders) {
      const end = order.t1 === null ? w : X(order.t1);
      if (end < 0) continue;
      ctx.globalAlpha = order.t1 === null ? 0.75 : 0.22;
      ctx.setLineDash(order.kind === 'limit' ? [] : order.kind === 'stop' ? [1, 6] : [7, 7]);
      ctx.beginPath();
      ctx.moveTo(Math.max(0, X(order.t0)), Y(order.y));
      ctx.lineTo(end, Y(order.y));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = ink.fg;
    ctx.lineWidth = 2.5;
    line((p) => p);
    for (const fill of sim.fills) if (X(fill.t) > -10) mark(X(fill.t), Y(fill.y), fill.side, sim.t - fill.t);
    ctx.beginPath();
    ctx.arc(X(sim.t), Y(sim.price), 4, 0, Math.PI * 2);
    ctx.fillStyle = ink.fg;
    ctx.fill();
  }
}
