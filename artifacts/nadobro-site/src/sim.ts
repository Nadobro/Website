/* What each bot does, on a made-up price. The rules are the real ones in small:
   Grid rests buys below the price and puts a sell one step above each one that fills; Reverse Grid adds as the move goes on and leaves by one
   trailing stop; Dynamic Grid changes between the two; Mid Mode keeps a quote on each side; Volume buys and
   sells spot in turn; Delta Neutral holds the coin against a short of the same size.
   Source for each rule: STORY.md. No profit is computed, because a drawing cannot promise one. */

export type Bot = 'grid' | 'rgrid' | 'dgrid' | 'mid' | 'vol' | 'dn';
export type Side = 'buy' | 'sell';
export type Kind = 'limit' | 'trigger' | 'stop';

export interface Order {
  y: number;
  side: Side;
  kind: Kind;
  t0: number;
  t1: number | null;
}
export interface Fill {
  t: number;
  y: number;
  side: Side;
  size: number;
}

export const DT = 1 / 30;
const STEP = 0.075;

/** A smooth made-up price: three sines, so the same time always gives the same price. */
const wave = (t: number, amp: number, speed: number, seed: number) => {
  const s = t * speed + seed;
  return amp * (Math.sin(s) * 0.55 + Math.sin(s * 2.17 + 1) * 0.3 + Math.sin(s * 4.9 + 2) * 0.15);
};
const fine = (t: number, seed: number) => Math.sin(t * 9.1 + seed) * 0.007 + Math.sin(t * 15.7 + seed * 2) * 0.004;
const ease = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export type Market = (t: number) => number;

/** The price each bot is shown on: the kind of market it is meant for. */
export const marketFor = (bot: Bot): Market => {
  const seed = { grid: 3, rgrid: 11, dgrid: 5, mid: 8, vol: 2, dn: 14 }[bot];
  if (bot === 'grid') return (t) => 0.5 + wave(t, 0.3, 0.8, seed) + fine(t, seed);
  if (bot === 'mid') return (t) => 0.5 + wave(t, 0.07, 1.3, seed) + fine(t, seed) * 1.5;
  if (bot === 'vol') return (t) => 0.5 + wave(t, 0.12, 0.6, seed) + fine(t, seed);
  if (bot === 'dn') return (t) => 0.5 + wave(t, 0.28, 0.5, seed) + fine(t, seed);
  if (bot === 'dgrid')
    return (t) => {
      const q = t % 22;
      const run = q < 10 ? 0 : Math.sin(((q - 10) / 12) * Math.PI) ** 1.3;
      return 0.36 + wave(t, q < 10 ? 0.14 : 0.03, 1.5, seed) + run * 0.5 + fine(t, seed);
    };
  return (t) => {
    const q = (t % 16) / 16;
    const run = q < 0.4 ? q / 0.4 : q < 0.5 ? 1 : q < 0.9 ? 1 - (q - 0.5) / 0.4 : 0;
    return 0.16 + ease(run) * 0.68 + wave(t, 0.03, 1.5, seed) + fine(t, seed);
  };
};

export class Sim {
  t = 0;
  price: number;
  path: number[] = [];
  orders: Order[] = [];
  fills: Fill[] = [];
  /** Delta Neutral: the price at which it bought and shorted. */
  entry = 0;
  funding: number[] = [];
  pos = 0;
  hedged = false;
  mode: 'grid' | 'rgrid';
  private centre: number;
  private anchor: number;
  private best: number;
  private lastQuote = -9;
  private lastTrade = 0;
  private stop: Order | null = null;

  constructor(readonly bot: Bot, readonly market: Market) {
    this.price = market(0);
    this.centre = this.anchor = this.best = this.price;
    this.mode = bot === 'rgrid' ? 'rgrid' : 'grid';
    if (bot === 'grid' || bot === 'dgrid') this.layGrid();
    if (bot === 'rgrid') this.layTriggers();
  }

  live() {
    return this.orders.filter((o) => o.t1 === null);
  }

  private place(y: number, side: Side, kind: Kind): Order {
    const o: Order = { y, side, kind, t0: this.t, t1: null };
    this.orders.push(o);
    return o;
  }
  private end(o: Order) {
    if (o.t1 === null) o.t1 = this.t;
  }
  private fill(side: Side, y: number, size = 1) {
    this.fills.push({ t: this.t, y, side, size });
    this.pos += side === 'buy' ? size : -size;
  }
  private cancelAll() {
    for (const o of this.live()) this.end(o);
    this.stop = null;
  }

  private layGrid() {
    // Grid buys first: a row of buys below the price, and no sells until a buy has filled
    this.centre = this.price;
    for (let k = 1; k <= 5; k++) this.place(this.centre - k * STEP, 'buy', 'limit');
  }
  private layTriggers() {
    this.anchor = this.best = this.price;
    for (let k = 1; k <= 4; k++) {
      this.place(this.anchor + k * STEP, 'buy', 'trigger');
      this.place(this.anchor - k * STEP, 'sell', 'trigger');
    }
  }

  private stepGrid() {
    for (const o of this.live()) {
      if (o.side === 'buy' && this.price <= o.y) {
        this.end(o);
        this.fill('buy', o.y);
        this.place(o.y + STEP, 'sell', 'limit');
      } else if (o.side === 'sell' && this.price >= o.y) {
        this.end(o);
        this.fill('sell', o.y);
        this.place(o.y - STEP, 'buy', 'limit');
      }
    }
    // holding nothing and the price has left upward: the unfilled buys follow it
    if (this.bot === 'grid' && this.pos === 0 && this.price > this.centre + STEP * 2) {
      this.cancelAll();
      this.layGrid();
    }
  }

  /** Returns true when the trailing stop closed the position. */
  private stepTriggers(): boolean {
    for (const o of this.live()) {
      if (o.kind !== 'trigger') continue;
      const hit = o.side === 'buy' ? this.price >= o.y : this.price <= o.y;
      if (!hit) continue;
      this.end(o);
      this.fill(o.side, o.y);
      // the first add picks the direction: the other side's triggers come off
      for (const other of this.live()) if (other.kind === 'trigger' && other.side !== o.side) this.end(other);
      this.best = this.price;
      this.moveStop();
    }
    if (this.pos === 0 || !this.stop) return false;
    const long = this.pos > 0;
    if (long ? this.price > this.best + STEP * 0.5 : this.price < this.best - STEP * 0.5) {
      this.best = this.price;
      this.moveStop();
    }
    if (long ? this.price <= this.stop.y : this.price >= this.stop.y) {
      const y = this.stop.y;
      this.cancelAll();
      this.fill(long ? 'sell' : 'buy', y, Math.abs(this.pos));
      return true;
    }
    return false;
  }
  private moveStop() {
    if (this.stop) this.end(this.stop);
    const long = this.pos > 0;
    this.stop = this.place(this.best + (long ? -1 : 1) * STEP * 2, long ? 'sell' : 'buy', 'stop');
  }

  step() {
    this.t += DT;
    this.price = this.market(this.t);
    const bot = this.bot;
    if (bot === 'grid') this.stepGrid();
    else if (bot === 'rgrid') {
      if (this.stepTriggers()) this.layTriggers();
    } else if (bot === 'dgrid') {
      if (this.mode === 'grid') {
        this.stepGrid();
        if (this.price > this.centre + STEP * 2.4 || this.price < this.centre - STEP * 5.6) {
          // the change: old orders off, what it holds closed at the market price, new orders in
          this.cancelAll();
          if (this.pos !== 0) this.fill(this.pos > 0 ? 'sell' : 'buy', this.price, Math.abs(this.pos));
          this.mode = 'rgrid';
          this.layTriggers();
        }
      } else if (this.stepTriggers()) {
        this.mode = 'grid';
        this.layGrid();
      }
    } else if (bot === 'mid') {
      for (const o of this.live()) {
        if (o.side === 'buy' ? this.price <= o.y : this.price >= o.y) {
          this.end(o);
          this.fill(o.side, o.y);
        }
      }
      if (this.t - this.lastQuote > 0.9 || this.live().length < 2) {
        this.cancelAll();
        this.place(this.price - 0.03, 'buy', 'limit');
        this.place(this.price + 0.03, 'sell', 'limit');
        this.lastQuote = this.t;
      }
    } else if (bot === 'vol') {
      if (this.t - this.lastTrade > 1.3) {
        this.fill(this.pos > 0 ? 'sell' : 'buy', this.price);
        this.lastTrade = this.t;
      }
    } else if (bot === 'dn') {
      if (!this.hedged && this.t > 1.2) {
        this.hedged = true;
        this.entry = this.price;
        this.fills.push({ t: this.t, y: this.price, side: 'buy', size: 1 }, { t: this.t, y: this.price, side: 'sell', size: 1 });
        this.lastTrade = this.t;
      } else if (this.hedged && this.t - this.lastTrade > 2.4) {
        this.funding.push(this.t);
        this.lastTrade = this.t;
      }
    }
    this.path.push(this.price);
  }

  run(seconds: number) {
    const n = Math.round(seconds / DT);
    for (let i = 0; i < n; i++) this.step();
    return this;
  }

  /** Forget what has scrolled off a drawing that never ends. */
  trim(before: number) {
    this.orders = this.orders.filter((o) => o.t1 === null || o.t1 > before);
    this.fills = this.fills.filter((f) => f.t > before);
    this.funding = this.funding.filter((t) => t > before);
  }
}
