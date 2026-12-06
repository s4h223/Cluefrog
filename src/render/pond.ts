import type { Skin } from '../game/skins';
import { getSkin } from '../game/skins';
import { drawBuoy, drawFrog, type FrogPose } from './frog';
import { drawText, textWidth } from './pixelFont';
import { PAL, clamp, dot, ease, ellipse, ellipseRing, hash1, hash2, lerp, line, rect } from './pixel';

/** World scale: virtual pixels per meter. */
export const PPM = 6;

export interface PondScene {
  /** Landing pads, in meters. Always includes 0. */
  pads: number[];
  frogM: number;
  inWater: boolean;
  /** Potential landing pad (absolute meters) while a riddle is live. */
  target: { m: number; perfect: boolean; label: string } | null;
  /** 0 (calm) → 1 (last second). */
  urgency: number;
  momentum: number;
  skin: Skin;
  pbM: number | null;
  reduced: boolean;
  /** Title screen: frog idles, camera centred, no arc. */
  idleTitle: boolean;
}

export type EngineEvent =
  | { type: 'launch'; power: number }
  | { type: 'land'; perfect: boolean; mult: number }
  | { type: 'splash' }
  | { type: 'buoy' }
  | { type: 'climb' };

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  g: number;
  kind?: 'spark' | 'drop';
}

interface Ripple {
  x: number;
  y: number;
  age: number;
  max: number;
  r0: number;
  color: string;
}

type Action =
  | {
      kind: 'leap';
      t0: number;
      from: number;
      to: number;
      flight: number;
      h: number;
      perfect: boolean;
      mult: number;
      landed: boolean;
      launched: boolean;
      resolve: () => void;
    }
  | {
      kind: 'fall';
      t0: number;
      from: number;
      to: number;
      flight: number;
      h: number;
      timedOut: boolean;
      targetM: number | null;
      splashed: boolean;
      launched: boolean;
      resolve: () => void;
    }
  | {
      kind: 'revive';
      t0: number;
      water: number;
      pad: number;
      buoyIn: boolean;
      climbed: boolean;
      resolve: () => void;
    };

const CROUCH = 0.22;
const LAND = 0.24;

export class PondEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  W = 320;
  H = 140;
  scale = 3;
  private raf = 0;
  private last = 0;
  private t = 0;
  private camX = -60;
  private camSnapped = false;
  private scene: PondScene = {
    pads: [0],
    frogM: 0,
    inWater: false,
    target: null,
    urgency: 0,
    momentum: 1,
    skin: getSkin('classic'),
    pbM: null,
    reduced: false,
    idleTitle: true,
  };
  private targetShown = 0; // displayed target meters (tweened)
  private targetAlpha = 0;
  private particles: Particle[] = [];
  private ripples: Ripple[] = [];
  private action: Action | null = null;
  private shakeUntil = 0;
  private flashUntil = 0;
  private flashColor: string = PAL.gold;
  private padDip: { m: number; t0: number } | null = null;
  private sinking: { m: number; t0: number } | null = null;
  private nextBubble = 1;
  private shootingStar: { x: number; y: number; t0: number } | null = null;
  private nextShoot = 8;
  private frogDraw = { x: 0, y: 0, pose: 'idle' as FrogPose, squash: 1, dir: 1 as 1 | -1, look: 0, swim: false };
  private buoy: { x: number; y: number; visible: boolean } = { x: 0, y: 0, visible: false };
  onEvent: ((e: EngineEvent) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.action?.resolve();
    this.action = null;
  }

  resize(cssW: number, cssH: number) {
    const s = clamp(Math.round(cssH / 128), 2, 6);
    const W = Math.max(120, Math.ceil(cssW / s));
    const H = Math.max(90, Math.ceil(cssH / s));
    this.scale = s;
    if (W !== this.W || H !== this.H || this.canvas.width !== W) {
      this.W = W;
      this.H = H;
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx.imageSmoothingEnabled = false;
    }
    this.canvas.style.width = `${W * s}px`;
    this.canvas.style.height = `${H * s}px`;
  }

  setScene(next: Partial<PondScene>) {
    const prevTarget = this.scene.target;
    this.scene = { ...this.scene, ...next };
    if (this.scene.target && !prevTarget) this.targetShown = this.scene.target.m;
    if (!this.camSnapped) {
      this.camX = this.cameraGoal();
      this.camSnapped = true;
    }
  }

  snapCamera() {
    this.camX = this.cameraGoal();
  }

  // ── Layout ────────────────────────────────────────────────────────────────

  private get horizonY() {
    return Math.round(this.H * 0.34);
  }
  private get laneY() {
    return Math.round(this.H * 0.69);
  }
  private wx(m: number) {
    return m * PPM;
  }
  private arcHeight(dpx: number, perfect = false) {
    const h = clamp(12 + dpx * 0.3, 12, this.H * 0.5);
    return perfect ? Math.min(h * 1.25, this.H * 0.58) : h;
  }
  private timeScale() {
    return this.scene.reduced ? 0.55 : 1;
  }

  private cameraGoal(): number {
    const W = this.W;
    if (this.action) {
      const fx = this.frogDraw.x;
      if (this.action.kind === 'revive') return fx - W * 0.4;
      return fx - W * 0.4;
    }
    const fx = this.wx(this.scene.inWater ? this.scene.frogM : this.scene.frogM);
    if (this.scene.idleTitle) return fx - W * 0.38;
    let goal = fx - W * 0.26;
    const tgt = this.scene.target;
    if (tgt) {
      const tx = this.wx(tgt.m);
      if (tx - goal > W * 0.86) goal = Math.min(tx - W * 0.86, fx - W * 0.1);
    }
    return goal;
  }

  // ── Animations (each resolves when the frog is settled) ──────────────────

  leap(fromM: number, toM: number, opts: { perfect: boolean; mult: number }): Promise<void> {
    this.action?.resolve();
    const from = this.wx(fromM);
    const to = this.wx(toM);
    const d = Math.abs(to - from);
    const flight = clamp(0.45 + d * 0.0022, 0.5, 1.25) + (opts.perfect ? 0.15 : 0);
    return new Promise((resolve) => {
      this.action = {
        kind: 'leap',
        t0: this.t,
        from,
        to,
        flight,
        h: this.arcHeight(d, opts.perfect),
        perfect: opts.perfect,
        mult: opts.mult,
        landed: false,
        launched: false,
        resolve,
      };
    });
  }

  fall(fromM: number, toM: number, opts: { timedOut: boolean; targetM: number | null }): Promise<void> {
    this.action?.resolve();
    const from = this.wx(fromM);
    const to = this.wx(toM);
    const d = Math.abs(to - from);
    if (opts.targetM != null) this.sinking = { m: opts.targetM, t0: this.t + (opts.timedOut ? 0 : CROUCH + 0.25) };
    return new Promise((resolve) => {
      this.action = {
        kind: 'fall',
        t0: this.t,
        from,
        to,
        flight: opts.timedOut ? 0.45 : clamp(0.45 + d * 0.002, 0.5, 1.1),
        h: opts.timedOut ? 8 : this.arcHeight(d) * 0.85,
        timedOut: opts.timedOut,
        targetM: opts.targetM,
        splashed: false,
        launched: false,
        resolve,
      };
    });
  }

  revive(waterM: number, padM: number): Promise<void> {
    this.action?.resolve();
    return new Promise((resolve) => {
      this.action = {
        kind: 'revive',
        t0: this.t,
        water: this.wx(waterM),
        pad: this.wx(padM),
        buoyIn: false,
        climbed: false,
        resolve,
      };
    });
  }

  celebrate() {
    const x = this.wx(this.scene.frogM);
    this.burst(x, this.laneY - 10, 28, [PAL.gold, PAL.frog, PAL.text], 1.2);
  }

  // ── Effects ──────────────────────────────────────────────────────────────

  private burst(x: number, y: number, n: number, colors: string[], power = 1, g = 60) {
    const count = this.scene.reduced ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (20 + Math.random() * 60) * power;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30 * power,
        life: 0,
        max: 0.5 + Math.random() * 0.6,
        color: colors[i % colors.length],
        size: Math.random() < 0.25 ? 2 : 1,
        g,
        kind: 'spark',
      });
    }
  }

  private splash(x: number, y: number, big: boolean) {
    const n = big ? 36 : 14;
    const count = this.scene.reduced ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * (big ? 70 : 40);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y,
        vx: spread,
        vy: -(40 + Math.random() * (big ? 90 : 50)),
        life: 0,
        max: 0.6 + Math.random() * 0.5,
        color: [PAL.waterFoam, PAL.text, PAL.waterHi, '#A9D3CF'][i % 4],
        size: Math.random() < 0.3 ? 2 : 1,
        g: 220,
        kind: 'drop',
      });
    }
    this.ripple(x, y, big ? 3 : 1);
  }

  private ripple(x: number, y: number, n = 1, color: string = PAL.waterHi) {
    for (let i = 0; i < n; i++) {
      this.ripples.push({ x, y, age: -i * 0.18, max: 1.1 + i * 0.2, r0: 3 + i, color });
    }
  }

  private shake(ms: number) {
    if (this.scene.reduced) return;
    this.shakeUntil = this.t + ms / 1000;
  }

  private flash(color: string, ms: number) {
    if (this.scene.reduced) return;
    this.flashColor = color;
    this.flashUntil = this.t + ms / 1000;
  }

  // ── Main loop ────────────────────────────────────────────────────────────

  private loop(now: number) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    this.t += dt;
    this.update(dt);
    this.render();
  }

  private update(dt: number) {
    const s = this.scene;
    const laneTop = this.laneY - 1;
    const restX = this.wx(s.frogM);

    // target pad drift
    if (s.target) {
      this.targetShown = lerp(this.targetShown, s.target.m, 1 - Math.pow(0.002, dt));
      this.targetAlpha = Math.min(1, this.targetAlpha + dt * 3);
    } else {
      this.targetAlpha = Math.max(0, this.targetAlpha - dt * 4);
    }

    const f = this.frogDraw;
    const a = this.action;
    const ts = this.timeScale();

    if (!a) {
      f.x = restX;
      f.dir = 1;
      f.look = 0;
      f.squash = 1;
      if (s.inWater) {
        f.pose = 'swim';
        f.swim = true;
        f.y = this.laneY + 7 + Math.round(Math.sin(this.t * 2.4));
        if (Math.random() < dt * 0.8) this.ripple(f.x, this.laneY + 4, 1);
      } else {
        f.swim = false;
        f.pose = 'idle';
        f.y = laneTop + this.padOffset(s.frogM);
        // momentum sparkles
        if (!s.reduced && s.momentum >= 2 && !s.idleTitle && Math.random() < dt * (s.momentum - 1.2) * 3) {
          this.particles.push({
            x: f.x + (Math.random() - 0.5) * 18,
            y: f.y - Math.random() * 6,
            vx: 0,
            vy: -12 - Math.random() * 10,
            life: 0,
            max: 0.9,
            color: s.momentum >= 3 ? PAL.gold : PAL.frog,
            size: 1,
            g: 0,
            kind: 'spark',
          });
        }
      }
    } else if (a.kind === 'leap') {
      const e = (this.t - a.t0) / ts;
      const crouch = CROUCH;
      if (e < crouch) {
        f.pose = 'crouch';
        f.x = a.from;
        f.y = laneTop + this.padOffset(a.from / PPM);
        f.squash = 1 - 0.12 * (e / crouch);
      } else if (e < crouch + a.flight) {
        if (!a.launched) {
          a.launched = true;
          this.onEvent?.({ type: 'launch', power: (a.to - a.from) / (10 * PPM * 3.5) });
          this.ripple(a.from, this.laneY + 1, 1);
          if (a.perfect) this.burst(a.from, laneTop - 4, 16, [PAL.gold, PAL.text], 0.8);
        }
        const u = (e - crouch) / a.flight;
        f.pose = 'jump';
        f.x = lerp(a.from, a.to, u);
        f.y = laneTop - 4 * a.h * u * (1 - u);
        f.squash = u < 0.5 ? 1.22 - u * 0.4 : 1.02;
        f.look = u < 0.5 ? 1 : -1;
        // momentum trail
        if (!s.reduced && (a.mult >= 1.5 || a.perfect)) {
          const col = a.perfect || a.mult >= 2.5 ? PAL.gold : PAL.frog;
          const n = a.mult >= 2.5 || a.perfect ? 2 : 1;
          for (let i = 0; i < n; i++)
            this.particles.push({
              x: f.x - 4 + (Math.random() - 0.5) * 4,
              y: f.y - 5 + (Math.random() - 0.5) * 4,
              vx: -10,
              vy: 4,
              life: 0,
              max: 0.35 + a.mult * 0.06,
              color: col,
              size: 1,
              g: 0,
              kind: 'spark',
            });
        }
      } else if (e < crouch + a.flight + LAND + (a.perfect ? 0.7 : 0.05)) {
        if (!a.landed) {
          a.landed = true;
          this.padDip = { m: a.to / PPM, t0: this.t };
          this.ripple(a.to, this.laneY + 1, a.perfect ? 3 : 2, a.perfect ? PAL.gold : PAL.waterHi);
          this.splash(a.to, this.laneY, false);
          if (a.perfect) {
            this.burst(a.to, laneTop - 8, 46, [PAL.gold, PAL.gold, '#FFF0B8', PAL.text], 1.5);
            this.flash(PAL.gold, 120);
            this.shake(160);
          } else if (a.mult >= 2) {
            this.burst(a.to, laneTop - 6, 18, [PAL.frog, PAL.text], 0.9);
          }
          this.onEvent?.({ type: 'land', perfect: a.perfect, mult: a.mult });
        }
        const le = e - crouch - a.flight;
        f.x = a.to;
        f.y = laneTop + this.padOffset(a.to / PPM);
        f.look = 0;
        if (le < LAND) {
          f.pose = 'land';
          f.squash = 1 - 0.1 * Math.sin((le / LAND) * Math.PI);
        } else {
          f.pose = a.perfect ? 'celebrate' : 'idle';
          f.squash = 1;
          if (a.perfect) f.y -= Math.round(Math.abs(Math.sin((le - LAND) * 9)) * 2);
        }
      } else {
        this.action = null;
        a.resolve();
      }
    } else if (a.kind === 'fall') {
      const e = (this.t - a.t0) / ts;
      const crouch = a.timedOut ? 0.35 : CROUCH;
      const waterY = this.laneY + 7;
      if (e < crouch) {
        f.pose = 'crouch';
        f.x = a.from + (a.timedOut ? Math.round(Math.sin(e * 60)) : 0);
        f.y = laneTop + this.padOffset(a.from / PPM);
      } else if (e < crouch + a.flight) {
        if (!a.launched) {
          a.launched = true;
          this.onEvent?.({ type: 'launch', power: a.timedOut ? 0.1 : 0.5 });
        }
        const u = (e - crouch) / a.flight;
        f.x = lerp(a.from, a.to, u);
        const arc = -4 * a.h * u * (1 - u);
        f.y = lerp(laneTop, waterY, u * u) + arc;
        f.pose = u < 0.45 ? 'jump' : 'fall';
        f.look = u < 0.45 ? 1 : 0;
        f.squash = u < 0.45 ? 1.15 : 1;
      } else if (e < crouch + a.flight + 0.9) {
        if (!a.splashed) {
          a.splashed = true;
          this.splash(a.to, this.laneY + 4, true);
          this.shake(320);
          this.flash(PAL.danger, 90);
          this.onEvent?.({ type: 'splash' });
        }
        f.x = a.to;
        f.pose = 'swim';
        f.swim = true;
        const se = e - crouch - a.flight;
        f.y = waterY + Math.round(Math.max(0, 6 - se * 14)) + Math.round(Math.sin(this.t * 2.4));
      } else {
        this.action = null;
        a.resolve();
      }
    } else if (a.kind === 'revive') {
      const e = (this.t - a.t0) / ts;
      const waterY = this.laneY + 7;
      const dropEnd = 0.5;
      const swimEnd = 1.7;
      const climbEnd = 2.05;
      this.buoy.visible = true;
      if (e < dropEnd) {
        const u = e / dropEnd;
        this.buoy.x = a.water + 6;
        this.buoy.y = lerp(-10, this.laneY + 3, ease.outCubic(u));
        f.x = a.water;
        f.pose = 'swim';
        f.y = waterY + Math.round(Math.sin(this.t * 2.4));
        f.dir = 1;
      } else if (e < swimEnd) {
        if (!a.buoyIn) {
          a.buoyIn = true;
          this.splash(a.water + 6, this.laneY + 3, false);
          this.onEvent?.({ type: 'buoy' });
        }
        const u = ease.inOutSine((e - dropEnd) / (swimEnd - dropEnd));
        f.x = lerp(a.water, a.pad + 10, u);
        f.dir = -1;
        f.pose = 'swim';
        f.y = waterY + Math.round(Math.sin(this.t * 6));
        this.buoy.x = f.x + 2;
        this.buoy.y = this.laneY + 3 + Math.round(Math.sin(this.t * 6 + 1));
        if (Math.random() < 0.35) this.ripple(f.x + 4, this.laneY + 4, 1);
      } else if (e < climbEnd) {
        if (!a.climbed) {
          a.climbed = true;
          this.onEvent?.({ type: 'climb' });
        }
        const u = (e - swimEnd) / (climbEnd - swimEnd);
        f.x = lerp(a.pad + 10, a.pad, u);
        f.y = lerp(waterY, laneTop, u) - 4 * 10 * u * (1 - u);
        f.pose = 'jump';
        f.dir = -1;
        this.buoy.y = this.laneY + 3 + u * 2;
      } else if (e < climbEnd + 0.15) {
        f.x = a.pad;
        f.y = laneTop;
        f.pose = 'land';
        f.dir = 1;
      } else {
        this.buoy.visible = false;
        this.padDip = { m: a.pad / PPM, t0: this.t };
        this.action = null;
        a.resolve();
      }
      f.swim = f.pose === 'swim';
    }

    // camera
    const goal = this.cameraGoal();
    const k = this.action ? 1 - Math.pow(0.0005, dt) : 1 - Math.pow(0.02, dt);
    this.camX = lerp(this.camX, goal, k);

    // particles
    for (const p of this.particles) {
      p.life += dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'drop' && p.y > this.laneY + 6 && p.vy > 0) p.life = p.max;
    }
    this.particles = this.particles.filter((p) => p.life < p.max);
    for (const r of this.ripples) r.age += dt;
    this.ripples = this.ripples.filter((r) => r.age < r.max);

    // ambient
    this.nextBubble -= dt;
    if (this.nextBubble <= 0 && !s.reduced) {
      this.nextBubble = 0.8 + Math.random() * 2.2;
      const bx = this.camX + Math.random() * this.W;
      const by = this.horizonY + 8 + Math.random() * (this.H - this.horizonY - 10);
      this.particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 0, max: 0.9, color: PAL.waterFoam, size: 1, g: 0, kind: undefined });
      setTimeout(() => this.ripple(bx, by, 1), 850);
    }
    this.nextShoot -= dt;
    if (this.nextShoot <= 0 && !s.reduced) {
      this.nextShoot = 14 + Math.random() * 20;
      this.shootingStar = { x: Math.random() * this.W * 0.7 + this.W * 0.2, y: 4 + Math.random() * this.horizonY * 0.4, t0: this.t };
    }
  }

  private padOffset(m: number): number {
    let off = 0;
    if (this.padDip && Math.abs(this.padDip.m - m) < 0.01) {
      const e = this.t - this.padDip.t0;
      if (e < 0.5) off = Math.round(Math.sin((e / 0.5) * Math.PI) * 2);
    }
    return off;
  }

  // ── Rendering ────────────────────────────────────────────────────────────

  private render() {
    const { ctx, W, H } = this;
    const s = this.scene;
    ctx.save();
    if (this.t < this.shakeUntil) {
      ctx.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
    }
    const cam = Math.round(this.camX);

    this.drawSky(cam);
    this.drawTrees(cam);
    this.drawWater(cam);
    this.drawPadsLayer(cam, 'back');
    this.drawFireflies(cam, 'back');
    this.drawMarkers(cam);
    this.drawLane(cam);
    this.drawArc(cam);
    this.drawFrogAndBuoy(cam);
    this.drawRipples(cam);
    this.drawParticles(cam);
    this.drawPadsLayer(cam, 'front');
    this.drawReeds(cam);
    this.drawFireflies(cam, 'front');

    if (this.t < this.flashUntil) {
      ctx.globalAlpha = 0.16;
      rect(ctx, 0, 0, W, H, this.flashColor);
      ctx.globalAlpha = 1;
    }
    if (s.urgency > 0) this.drawUrgency();
    ctx.restore();
  }

  private drawSky(cam: number) {
    const { ctx, W } = this;
    const hz = this.horizonY;
    rect(ctx, -4, -4, W + 8, hz + 4, PAL.bg);
    const b1 = Math.round(hz * 0.55);
    const b2 = Math.round(hz * 0.82);
    rect(ctx, -4, b1, W + 8, hz - b1, PAL.sky2);
    rect(ctx, -4, b2, W + 8, hz - b2, PAL.sky3);
    // dithered seams
    for (let x = -4; x < W + 4; x += 2) {
      dot(ctx, x, b1 - 1, PAL.sky2);
      dot(ctx, x + 1, b2 - 1, PAL.sky3);
    }
    // stars
    const off = Math.floor(cam * 0.03);
    const n = Math.round((W * hz) / 140);
    for (let i = 0; i < n; i++) {
      const sx = Math.floor(hash1(i * 7 + 1) * (W + 200));
      const x = ((sx - off) % (W + 200) + W + 200) % (W + 200) - 100;
      const y = Math.floor(hash1(i * 13 + 5) * (hz * 0.85));
      if (x < 0 || x >= W) continue;
      const tw = Math.sin(this.t * (0.8 + hash1(i) * 2.4) + i);
      const bright = hash1(i * 3 + 9) > 0.86;
      if (bright) {
        dot(ctx, x, y, tw > -0.2 ? PAL.text : PAL.muted);
        if (tw > 0.6) {
          dot(ctx, x - 1, y, '#556070');
          dot(ctx, x + 1, y, '#556070');
          dot(ctx, x, y - 1, '#556070');
          dot(ctx, x, y + 1, '#556070');
        }
      } else if (tw > -0.5) {
        dot(ctx, x, y, tw > 0.4 ? '#8A96A0' : '#4A5664');
      }
    }
    // shooting star
    if (this.shootingStar) {
      const e = this.t - this.shootingStar.t0;
      if (e > 0.7) this.shootingStar = null;
      else {
        const x = this.shootingStar.x - e * 120;
        const y = this.shootingStar.y + e * 40;
        for (let i = 0; i < 8; i++) dot(ctx, x + i * 2, y - i * 0.66, i < 2 ? PAL.text : i < 5 ? PAL.muted : '#3A4656');
      }
    }
    // moon
    const mx = Math.round(W * (W > 300 ? 0.8 : 0.56) - cam * 0.01);
    const my = Math.round(hz * 0.58);
    const mr = Math.max(5, Math.round(this.H * 0.05));
    ellipse(ctx, mx, my, mr + 5, mr + 5, '#101824');
    ellipse(ctx, mx, my, mr + 2, mr + 2, '#151F2C');
    ellipse(ctx, mx, my, mr, mr, PAL.moon);
    ellipse(ctx, mx + 2, my + 1, Math.max(1, Math.round(mr * 0.3)), Math.max(1, Math.round(mr * 0.25)), PAL.moonShade);
    dot(ctx, mx - 2, my - 2, PAL.moonShade);
    dot(ctx, mx - 1, my + 3, PAL.moonShade);
    rect(ctx, mx - mr + 2, my - 1, 1, 2, PAL.moonShade);
  }

  private treeHeight(x: number, layer: number): number {
    const base = this.H * (layer === 0 ? 0.07 : 0.045);
    let h = base + Math.sin(x * 0.021 + layer * 3) * 3 + Math.sin(x * 0.057 + layer) * 2;
    const cell = layer === 0 ? 13 : 9;
    const k = Math.floor(x / cell);
    for (let c = k - 2; c <= k + 2; c++) {
      if (hash2(c, layer + 11) < 0.35) continue;
      const px = c * cell + Math.floor(hash2(c, layer + 3) * cell);
      const ph = this.H * (layer === 0 ? 0.1 : 0.075) + hash2(c, layer + 7) * this.H * 0.07;
      const dx = Math.abs(x - px);
      // stepped pine silhouette
      const v = ph - Math.floor(dx * 1.1) * 2 - (Math.floor(dx) % 2);
      if (v > h) h = v;
    }
    return Math.max(0, Math.round(h));
  }

  private drawTrees(cam: number) {
    const { ctx, W } = this;
    const hz = this.horizonY;
    for (let layer = 0; layer < 2; layer++) {
      const p = layer === 0 ? 0.08 : 0.18;
      const col = layer === 0 ? '#0D1620' : PAL.tree;
      for (let x = 0; x < W; x++) {
        const h = this.treeHeight(x + Math.floor(cam * p), layer);
        if (h > 0) rect(ctx, x, hz - h, 1, h, col);
      }
    }
    rect(ctx, 0, hz - 1, W, 1, PAL.tree);
  }

  private drawWater(cam: number) {
    const { ctx, W, H } = this;
    const hz = this.horizonY;
    rect(ctx, 0, hz, W, H - hz, PAL.pond);
    const deep = Math.round(lerp(hz, H, 0.72));
    rect(ctx, 0, deep, W, H - deep, PAL.pondDeep);
    for (let x = 0; x < W; x += 2) dot(ctx, x + ((deep >> 0) % 2), deep - 1, PAL.pondDeep);
    rect(ctx, 0, hz, W, 2, '#14303A');

    // treeline reflection
    for (let x = 0; x < W; x++) {
      const h = Math.round(this.treeHeight(x + Math.floor(cam * 0.18), 1) * 0.45);
      for (let y = 0; y < h; y += 1) {
        if ((y + Math.floor(this.t * 2)) % 3 === 0) continue;
        const wob = Math.round(Math.sin((hz + y) * 0.9 + this.t * 1.6) * 1);
        dot(ctx, x + wob, hz + 2 + y, '#0C1A23');
      }
    }

    // moon reflection
    const mx = Math.round(W * (W > 300 ? 0.8 : 0.56) - cam * 0.01);
    for (let y = hz + 3; y < H; y += 2) {
      const depth = (y - hz) / (H - hz);
      const w = Math.round((5 - depth * 3) + Math.sin(y * 0.7 + this.t * 3) * 2);
      if (w <= 0) continue;
      const ox = Math.round(Math.sin(y * 0.4 + this.t * 1.8) * 2);
      const col = depth < 0.3 ? '#8FA7A0' : depth < 0.6 ? '#4E7076' : '#2E5058';
      if ((y >> 1) % 3 === 2 && depth > 0.2) continue;
      rect(ctx, mx - w + ox, y, w * 2, 1, col);
    }

    // ripple dashes with depth parallax
    for (let y = hz + 4; y < H; y += 3) {
      const depth = (y - hz) / (H - hz);
      const p = lerp(0.35, 1.25, depth);
      const off = cam * p + this.t * (this.scene.reduced ? 0 : 1.5 + depth * 2);
      const cell = Math.round(lerp(18, 34, depth));
      const k0 = Math.floor(off / cell) - 1;
      const k1 = Math.ceil((off + W) / cell) + 1;
      for (let k = k0; k <= k1; k++) {
        const r = hash2(k, y);
        if (r < 0.35) continue;
        const len = 2 + Math.floor(hash2(k, y + 1) * (3 + depth * 6));
        const x = Math.round(k * cell + hash2(k, y + 2) * cell - off + Math.sin(this.t * 0.9 + k) * 1.5);
        const vis = Math.sin(this.t * (0.6 + r) + k * 1.7 + y);
        if (vis < -0.4) continue;
        rect(ctx, x, y, len, 1, r > 0.93 && vis > 0.6 ? PAL.waterHi : PAL.water);
      }
    }

    // floating leaves
    for (let i = 0; i < 7; i++) {
      const y = Math.round(lerp(hz + 6, H - 4, hash1(i * 31 + 2)));
      const depth = (y - hz) / (H - hz);
      const p = lerp(0.35, 1.25, depth);
      const span = W + 60;
      const lx = hash1(i * 17 + 4) * span * 3 + this.t * (this.scene.reduced ? 0 : 1.2);
      const x = Math.round((((lx - cam * p) % span) + span) % span) - 30;
      const bob = Math.round(Math.sin(this.t * 1.3 + i) * 0.6);
      rect(ctx, x, y + bob, 3, 1, i % 2 ? '#5E6B34' : '#7A6A3A');
      dot(ctx, x + 1, y + bob - 1, i % 2 ? '#74843F' : '#9A8448');
    }
  }

  private drawPad(cx: number, cy: number, rx: number, seed: number, tint: 'lane' | 'back' | 'front', dashedGlow?: string) {
    const ctx = this.ctx;
    const ry = Math.max(2, Math.round(rx * 0.36));
    const pal =
      tint === 'back'
        ? { pad: '#2A5232', hi: '#356440', dark: '#1B3423' }
        : tint === 'front'
          ? { pad: '#2C5634', hi: '#3A6A40', dark: '#152A1A' }
          : { pad: PAL.pad, hi: PAL.padHi, dark: PAL.padDark };
    ellipse(ctx, cx, cy + 1, rx, ry, pal.dark);
    ellipse(ctx, cx, cy, rx, ry, pal.pad);
    // rim highlight along the far (top) edge
    const topW = Math.round(rx * 0.7);
    rect(ctx, cx - topW, cy - ry, topW * 2 + 1, 1, pal.hi);
    if (ry > 2) {
      rect(ctx, cx - rx + 1, cy - ry + 1, 2, 1, pal.hi);
      rect(ctx, cx + rx - 2, cy - ry + 1, 2, 1, pal.hi);
    }
    // notch wedge
    const dir = hash1(seed) > 0.5 ? 1 : -1;
    for (let i = 1; i <= rx; i++) {
      const w = Math.floor((i / rx) * ry * 0.7);
      rect(ctx, cx + dir * i, cy - w, 1, w * 2 + 1, PAL.pond);
    }
    // veins
    if (rx > 6) {
      const vx = Math.round(rx * 0.6);
      const vy = Math.max(1, ry - 1);
      ctx.fillStyle = pal.dark;
      for (let i = 1; i < vx; i += 2) dot(ctx, cx - dir * i, cy, pal.dark);
      for (let i = 1; i < vx - 1; i += 2) {
        dot(ctx, cx - dir * Math.round(i * 0.8), cy - Math.round((i / vx) * vy), pal.dark);
        dot(ctx, cx - dir * Math.round(i * 0.8), cy + Math.round((i / vx) * vy), pal.dark);
      }
    }
    // flower
    if (hash1(seed * 3 + 1) > 0.78 && rx > 6) {
      const fx = cx - dir * Math.round(rx * 0.35);
      const fy = cy - 1;
      rect(ctx, fx - 1, fy - 1, 3, 2, PAL.flower);
      dot(ctx, fx, fy - 2, PAL.flowerHi);
      dot(ctx, fx, fy - 1, '#FFE07A');
    }
    if (dashedGlow) ellipseRing(ctx, cx, cy, rx + 2, ry + 2, dashedGlow, true);
  }

  private drawPadsLayer(cam: number, layer: 'back' | 'front') {
    const { H } = this;
    const hz = this.horizonY;
    const lane = this.laneY;
    const bands =
      layer === 'back'
        ? [
            { y0: hz + 5, y1: hz + 12, p: 0.55, size: [3, 5], cell: 46, density: 0.5 },
            { y0: hz + 13, y1: lane - 12, p: 0.78, size: [5, 8], cell: 58, density: 0.55 },
          ]
        : [{ y0: lane + 15, y1: H + 4, p: 1.3, size: [11, 16], cell: 96, density: 0.45 }];
    bands.forEach((b, bi) => {
      if (b.y1 <= b.y0) return;
      const off = cam * b.p;
      const k0 = Math.floor(off / b.cell) - 1;
      const k1 = Math.ceil((off + this.W) / b.cell) + 1;
      for (let k = k0; k <= k1; k++) {
        const seed = k * 7 + bi * 1000 + (layer === 'front' ? 5000 : 0);
        if (hash1(seed) > b.density) continue;
        const x = Math.round(k * b.cell + hash1(seed + 1) * b.cell * 0.7 - off);
        const y = Math.round(lerp(b.y0, b.y1, hash1(seed + 2)));
        const rx = Math.round(lerp(b.size[0], b.size[1], hash1(seed + 3)));
        const bob = Math.round(Math.sin(this.t * 0.8 + k) * 0.5);
        this.drawPad(x, y + bob, rx, seed, layer);
      }
    });
  }

  private drawLane(cam: number) {
    const s = this.scene;
    const lane = this.laneY;
    const sinkingM = this.sinking?.m;
    s.pads.forEach((m, i) => {
      const x = this.wx(m) - cam;
      if (x < -30 || x > this.W + 30) return;
      const rx = 10 + Math.floor(hash1(i * 5 + 3) * 3);
      let glow: string | undefined;
      if (!s.inWater && Math.abs(m - s.frogM) < 0.01 && !s.idleTitle && !this.action) {
        if (s.momentum >= 3) glow = this.t % 0.6 < 0.3 ? PAL.gold : PAL.goldDark;
        else if (s.momentum >= 2) glow = this.t % 0.8 < 0.4 ? PAL.frog : '#5E9E3A';
      }
      this.drawPad(x, lane + this.padOffset(m), rx, i * 5 + 3, 'lane', glow);
    });

    // potential target pad
    const tgt = s.target;
    const leapAction = this.action?.kind === 'leap' ? this.action : null;
    const fallAction = this.action?.kind === 'fall' ? this.action : null;
    if ((tgt && this.targetAlpha > 0) || leapAction || fallAction) {
      let m = leapAction ? leapAction.to / PPM : this.targetShown;
      if (fallAction) m = fallAction.targetM ?? m;
      const x = Math.round(this.wx(m) - cam);
      let y = lane;
      let rx = 10;
      if (fallAction && this.sinking) {
        const e = this.t - this.sinking.t0;
        if (e > 0) {
          y += Math.round(Math.min(6, e * 10));
          rx = Math.max(0, Math.round(10 - e * 14));
          if (Math.random() < 0.3) this.particles.push({ x: this.wx(m) + (Math.random() - 0.5) * 10, y: lane + 2, vx: 0, vy: -8, life: 0, max: 0.4, color: PAL.waterFoam, size: 1, g: 0 });
        }
      }
      if (fallAction && fallAction.timedOut) rx = 0;
      if (leapAction?.landed) return; // real pad now drawn in lane list
      if (sinkingM != null && !fallAction) this.sinking = null;
      if (rx > 0 && x > -30 && x < this.W + 30) {
        const urgent = s.urgency > 0 && Math.floor(this.t * (3 + s.urgency * 6)) % 2 === 0;
        const glow = urgent ? PAL.danger : tgt?.perfect ? PAL.gold : PAL.frog;
        this.drawPad(x, y, rx, 999, 'lane', leapAction || fallAction ? undefined : glow);
      }
    }
  }

  private drawArc(cam: number) {
    const s = this.scene;
    if (!s.target || this.action || s.inWater || s.idleTitle || this.targetAlpha < 0.3) return;
    const ctx = this.ctx;
    const x0 = this.wx(s.frogM);
    const x1 = this.wx(this.targetShown);
    const d = x1 - x0;
    if (d <= 2) return;
    const h = this.arcHeight(d, s.target.perfect);
    const y0 = this.laneY - 6;
    const y1 = this.laneY - 3;
    const urgent = s.urgency > 0 && Math.floor(this.t * (3 + s.urgency * 6)) % 2 === 0;
    const col = urgent ? PAL.danger : s.target.perfect ? PAL.gold : PAL.frog;
    const dim = urgent ? '#7A2E2E' : s.target.perfect ? PAL.goldDark : '#4E7A34';
    const steps = Math.max(6, Math.round(d / 4));
    const march = this.scene.reduced ? 0 : (this.t * 6) % 1;
    for (let i = 1; i < steps; i++) {
      const u = (i - march) / steps;
      if (u <= 0.04 || u >= 0.96) continue;
      const x = lerp(x0, x1, u) - cam;
      const y = lerp(y0, y1, u) - 4 * h * u * (1 - u);
      const big = i % 3 === 0;
      rect(this.ctx, x, y, big ? 2 : 1, big ? 2 : 1, big ? col : dim);
    }
    // label at apex
    const ax = lerp(x0, x1, 0.5) - cam;
    const ay = lerp(y0, y1, 0.5) - h - 9;
    const label = s.target.label;
    const tw = textWidth(label, 'small');
    rect(ctx, ax - tw / 2 - 2, ay - 1, tw + 4, 7, PAL.bg);
    drawText(ctx, label, ax, ay, col, 'small', 1, 'center');
  }

  private drawMarkers(cam: number) {
    const ctx = this.ctx;
    const y = this.laneY + 8;
    const first = Math.max(0, Math.floor((cam - 20) / (PPM * 10)) * 10);
    for (let m = first; m * PPM - cam < this.W + 20; m += 10) {
      const x = Math.round(m * PPM - cam);
      const label = `${m}M`;
      const tw = textWidth(label, 'small');
      const special = m === 135;
      rect(ctx, x, y, 1, 7, PAL.wood);
      rect(ctx, x - Math.ceil(tw / 2) - 2, y - 1, tw + 4, 7, special ? PAL.goldDark : PAL.wood);
      rect(ctx, x - Math.ceil(tw / 2) - 2, y - 1, tw + 4, 1, special ? PAL.gold : PAL.woodHi);
      drawText(ctx, label, x - Math.ceil(tw / 2), y, special ? '#2A1A06' : '#2A1E14', 'small');
      dot(ctx, x, y + 7, PAL.water);
      dot(ctx, x - 1, y + 7, PAL.water);
      dot(ctx, x + 1, y + 7, PAL.water);
    }
    // 135m line is always meaningful even between tens
    const mx = Math.round(135 * PPM - cam);
    if (mx > -20 && mx < this.W + 20) {
      const tw = textWidth('MAX', 'small');
      rect(ctx, mx, this.laneY - 20, 1, 20, PAL.goldDark);
      rect(ctx, mx + 1, this.laneY - 20, tw + 4, 7, PAL.gold);
      drawText(ctx, 'MAX', mx + 3, this.laneY - 19, '#2A1A06', 'small');
    }
    // personal best flag
    const pb = this.scene.pbM;
    if (pb != null && pb > 0) {
      const px = Math.round(pb * PPM - cam);
      if (px > -20 && px < this.W + 20) {
        const top = this.laneY - 24;
        rect(ctx, px, top, 1, 20, PAL.muted);
        const wave = Math.round(Math.sin(this.t * 4));
        rect(ctx, px + 1, top + wave * 0, 9, 6, PAL.frog);
        rect(ctx, px + 9, top + 1 + (wave > 0 ? 1 : 0), 1, 4, PAL.frog);
        drawText(ctx, 'PB', px + 2, top + 1, '#13261A', 'small');
      }
    }
  }

  private drawFrogAndBuoy(cam: number) {
    const f = this.frogDraw;
    const s = this.scene;
    const x = f.x - cam;
    // shadow on water during flight
    if (this.action && (f.pose === 'jump' || f.pose === 'fall') && f.y < this.laneY - 4) {
      const sh = Math.max(2, 7 - Math.round((this.laneY - f.y) / 10));
      ellipse(this.ctx, x, this.laneY + 1, sh, 1, '#0A1820');
    }
    if (this.buoy.visible) drawBuoy(this.ctx, this.buoy.x - cam, this.buoy.y, 5);
    let glow: string | null = null;
    if (!s.reduced && (this.action?.kind === 'leap' && this.action.perfect)) glow = null;
    drawFrog(this.ctx, x, f.y, s.skin, {
      pose: f.pose,
      t: this.t,
      squash: f.squash,
      dir: f.dir,
      look: f.look,
      waterY: this.laneY + 4,
      glow,
    });
    if (f.pose === 'swim' || f.swim) {
      // water line ring around swimming frog
      ellipseRing(this.ctx, x, this.laneY + 4, 9, 2, PAL.waterHi, true);
    }
    // nervous sweat drop in the last seconds
    if (s.urgency > 0.3 && !this.action && !s.inWater) {
      const k = (this.t * 1.5) % 1;
      const dx = x + 9;
      const dy = f.y - 17 + Math.round(k * 5);
      if (k < 0.8) {
        dot(this.ctx, dx, dy, '#9FD8F0');
        dot(this.ctx, dx, dy + 1, '#9FD8F0');
        dot(this.ctx, dx - 1, dy + 1, '#5FA8C8');
      }
    }
    if (s.skin.accessory === 'halo' || s.momentum >= 3) {
      // handled in drawFrog / pad glow
    }
  }

  private drawRipples(cam: number) {
    for (const r of this.ripples) {
      if (r.age < 0) continue;
      const u = r.age / r.max;
      const rx = r.r0 + u * 16;
      const col = u < 0.5 ? r.color : PAL.water;
      ellipseRing(this.ctx, r.x - cam, r.y, rx, Math.max(1, rx * 0.3), col, u > 0.6);
    }
  }

  private drawParticles(cam: number) {
    for (const p of this.particles) {
      const u = p.life / p.max;
      if (p.kind === undefined) {
        // bubble: grows then pops
        const r = u < 0.8 ? 1 : 2;
        ellipseRing(this.ctx, p.x - cam, p.y, r, r * 0.6 + 0.4, PAL.waterFoam);
        continue;
      }
      if (u > 0.75 && Math.floor(p.life * 30) % 2 === 0) continue;
      rect(this.ctx, p.x - cam, p.y, p.size, p.size, p.color);
    }
  }

  private drawReeds(cam: number) {
    const { ctx, H } = this;
    const p = 1.45;
    const cell = 140;
    const off = cam * p;
    const k0 = Math.floor(off / cell) - 1;
    const k1 = Math.ceil((off + this.W) / cell) + 1;
    for (let k = k0; k <= k1; k++) {
      if (hash1(k * 11 + 77) > 0.55) continue;
      const bx = Math.round(k * cell + hash1(k * 11 + 78) * cell - off);
      const n = 3 + Math.floor(hash1(k * 11 + 79) * 4);
      for (let i = 0; i < n; i++) {
        const x = bx + i * 3 + Math.floor(hash1(k * 40 + i) * 2);
        const h = Math.round(H * 0.16 + hash1(k * 50 + i) * H * 0.14);
        const sway = Math.round(Math.sin(this.t * 1.1 + i + k) * (this.scene.reduced ? 0 : 1));
        line(ctx, x, H, x + sway, H - h, PAL.reed);
        if (hash1(k * 60 + i) > 0.45) rect(ctx, x + sway - 1, H - h - 1, 3, 5, '#3A2A1C');
      }
    }
  }

  private drawFireflies(cam: number, layer: 'back' | 'front') {
    const { ctx, W } = this;
    const n = layer === 'back' ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const seed = i + (layer === 'front' ? 100 : 0);
      const p = layer === 'back' ? lerp(0.5, 0.9, hash1(seed * 9)) : lerp(1.1, 1.3, hash1(seed * 9));
      const span = W + 80;
      const mv = this.scene.reduced ? 0 : 1;
      const lx = hash1(seed * 13) * span * 4 + Math.sin(this.t * 0.35 + seed) * 18 * mv;
      const x = Math.round((((lx - cam * p) % span) + span) % span) - 40;
      const baseY = layer === 'back' ? lerp(this.horizonY - 14, this.laneY - 6, hash1(seed * 5)) : lerp(this.laneY + 6, this.H - 8, hash1(seed * 5));
      const y = Math.round(baseY + Math.sin(this.t * 0.7 + seed * 2) * 4 * mv);
      const glow = Math.sin(this.t * (1.2 + hash1(seed) * 1.5) + seed * 3);
      if (glow < -0.1) continue;
      if (glow > 0.55) {
        dot(ctx, x - 1, y, '#58652F');
        dot(ctx, x + 1, y, '#58652F');
        dot(ctx, x, y - 1, '#58652F');
        dot(ctx, x, y + 1, '#58652F');
      }
      dot(ctx, x, y, glow > 0.3 ? PAL.firefly : '#9AA85A');
    }
  }

  private drawUrgency() {
    const { ctx, W, H } = this;
    const u = this.scene.urgency;
    const on = Math.floor(this.t * (2 + u * 6)) % 2 === 0;
    const col = on ? PAL.danger : '#7A2E2E';
    const th = u > 0.6 ? 2 : 1;
    rect(ctx, 0, 0, W, th, col);
    rect(ctx, 0, H - th, W, th, col);
    rect(ctx, 0, 0, th, H, col);
    rect(ctx, W - th, 0, th, H, col);
    // corner brackets
    const c = 6;
    rect(ctx, 0, 0, c, 2, PAL.danger);
    rect(ctx, 0, 0, 2, c, PAL.danger);
    rect(ctx, W - c, 0, c, 2, PAL.danger);
    rect(ctx, W - 2, 0, 2, c, PAL.danger);
    rect(ctx, 0, H - 2, c, 2, PAL.danger);
    rect(ctx, 0, H - c, 2, c, PAL.danger);
    rect(ctx, W - c, H - 2, c, 2, PAL.danger);
    rect(ctx, W - 2, H - c, 2, c, PAL.danger);
  }
}
