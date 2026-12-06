import { isPerfect, type RoundRecord } from '../game/run';
import type { Skin } from '../game/skins';
import { MAX_DAILY_DISTANCE } from '../game/constants';
import { drawFrog, type FrogPose } from './frog';
import { drawText } from './pixelFont';
import { PAL, clamp, dot, ellipse, hash1, lerp, rect } from './pixel';

export interface JourneyLayout {
  x: number;
  y: number;
  w: number;
  h: number;
}

function span(records: RoundRecord[]) {
  const far = records.reduce((m, r) => Math.max(m, r.toM), 0);
  return Math.max(MAX_DAILY_DISTANCE, far) + 8;
}

/** Static journey map: water, distance ticks, every arc and pad of the run. */
export function drawJourneyMap(ctx: CanvasRenderingContext2D, L: JourneyLayout, records: RoundRecord[], t = 0) {
  const total = span(records);
  const px = (m: number) => Math.round(L.x + 6 + (m / total) * (L.w - 12));
  const laneY = Math.round(L.y + L.h * 0.72);
  // sky + water
  rect(ctx, L.x, L.y, L.w, L.h, PAL.bg);
  for (let i = 0; i < Math.round(L.w / 8); i++) {
    const sx = L.x + Math.floor(hash1(i * 7 + 3) * L.w);
    const sy = L.y + Math.floor(hash1(i * 11 + 1) * (L.h * 0.4));
    dot(ctx, sx, sy, Math.sin(t * 2 + i) > 0 ? '#5A6676' : '#2E3846');
  }
  rect(ctx, L.x, Math.round(L.y + L.h * 0.5), L.w, Math.round(L.h * 0.5), PAL.pond);
  for (let y = Math.round(L.y + L.h * 0.5) + 3; y < L.y + L.h; y += 3) {
    for (let k = 0; k < L.w / 14; k++) {
      const x = L.x + Math.floor(hash1(k * 31 + y) * L.w + Math.sin(t + k) * 1.5);
      if (hash1(k + y * 3) > 0.5) rect(ctx, x, y, 3, 1, PAL.water);
    }
  }
  // ticks
  [0, 50, 100, 135].forEach((m) => {
    const x = px(m);
    rect(ctx, x, laneY + 5, 1, 4, m === 135 ? PAL.gold : PAL.muted);
    drawText(ctx, `${m}`, x, laneY + 10, m === 135 ? PAL.gold : PAL.muted, 'small', 1, 'center');
  });
  // start pad
  const pads = [0, ...records.filter((r) => r.correct).map((r) => r.toM)];
  pads.forEach((m) => {
    ellipse(ctx, px(m), laneY + 1, 5, 2, PAL.padDark);
    ellipse(ctx, px(m), laneY, 5, 2, PAL.pad);
  });
  // arcs (missed riddles have none — the frog stayed put)
  records.forEach((r) => {
    if (!r.correct) return;
    const x0 = px(r.fromM);
    const x1 = px(r.toM);
    const d = Math.max(1, x1 - x0);
    const h = clamp(6 + d * 0.35, 6, L.h * 0.5);
    const col = isPerfect(r) ? PAL.gold : PAL.frog;
    const steps = Math.max(4, Math.round(d / 2.5));
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const y = laneY - 4 - 4 * h * u * (1 - u);
      dot(ctx, Math.round(lerp(x0, x1, u)), Math.round(y), col);
    }
  });
}

type FrogAt = { m: number; lift: number; pose: FrogPose };

/** Animated replay of a run for the results screen. */
export class JourneyReplay {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private t0 = performance.now();
  private records: RoundRecord[];
  private skin: Skin;
  private reduced: boolean;
  private W: number;
  private H: number;

  constructor(canvas: HTMLCanvasElement, records: RoundRecord[], skin: Skin, reduced: boolean) {
    this.W = canvas.width;
    this.H = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d');
    this.ctx = ctx;
    ctx.imageSmoothingEnabled = false;
    this.records = records;
    this.skin = skin;
    this.reduced = reduced;
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  private loop(now: number) {
    this.raf = requestAnimationFrame(this.loop);
    this.draw((now - this.t0) / 1000);
  }

  private draw(t: number) {
    const { ctx, W, H } = this;
    const L = { x: 0, y: 0, w: W, h: H };
    const shown = this.reduced ? { done: this.records, frog: this.finalFrog() } : this.visibleRecords(t);
    drawJourneyMap(ctx, L, shown.done, t);
    const total = span(this.records);
    const px = (m: number) => L.x + 6 + (m / total) * (L.w - 12);
    const laneY = Math.round(L.y + L.h * 0.72);
    const f = shown.frog;
    drawFrog(ctx, px(f.m), laneY - 1 - f.lift, this.skin, { pose: f.pose, t });
  }

  private finalFrog(): FrogAt {
    return { m: this.records.reduce((a, r) => Math.max(a, r.toM), 0), lift: 0, pose: 'celebrate' };
  }

  /** Timeline: each solved riddle ≈ 1s, each missed one a short pause, then hold and loop. */
  private visibleRecords(t: number): { done: RoundRecord[]; frog: FrogAt } {
    const recs = this.records;
    const durs = recs.map((r) => (r.correct ? 1.0 : 0.5));
    const total = durs.reduce((a, b) => a + b, 0) + 2.5;
    let e = t % total;
    for (let i = 0; i < recs.length; i++) {
      const r = recs[i];
      const d = durs[i];
      if (e < d) {
        const done = recs.slice(0, i);
        if (!r.correct) return { done: recs.slice(0, i + 1), frog: { m: r.fromM, lift: 0, pose: 'idle' } };
        const flight = 0.55;
        if (e < 0.15) return { done, frog: { m: r.fromM, lift: 0, pose: 'crouch' } };
        if (e < 0.15 + flight) {
          const u = (e - 0.15) / flight;
          const dpx = ((r.toM - r.fromM) / span(recs)) * (this.W - 12);
          const h = clamp(6 + dpx * 0.35, 6, this.H * 0.5);
          return { done, frog: { m: lerp(r.fromM, r.toM, u), lift: 4 * h * u * (1 - u), pose: 'jump' } };
        }
        return { done: recs.slice(0, i + 1), frog: { m: r.toM, lift: 0, pose: isPerfect(r) ? 'celebrate' : 'land' } };
      }
      e -= d;
    }
    return { done: recs, frog: this.finalFrog() };
  }
}
