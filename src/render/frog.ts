import type { Skin } from '../game/skins';
import { ellipse, ellipseRing, line, rect } from './pixel';

export type FrogPose = 'idle' | 'crouch' | 'jump' | 'fall' | 'swim' | 'celebrate' | 'land';

export interface FrogDrawOpts {
  pose: FrogPose;
  /** Seconds, for breathing/blinking. */
  t: number;
  /** 1 = normal, <1 squashed, >1 stretched. */
  squash?: number;
  /** 1 faces right, −1 faces left. */
  dir?: 1 | -1;
  /** −1 looks down … 1 looks up. */
  look?: number;
  /** Water line for the swim pose (anything below is hidden). */
  waterY?: number;
  /** Optional colour override for the outline (momentum glow). */
  glow?: string | null;
}

function mix(hex: string, toward: string, amt: number): string {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(toward.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - amt) + ((b >> 16) & 255) * amt);
  const g = Math.round(((a >> 8) & 255) * (1 - amt) + ((b >> 8) & 255) * amt);
  const bl = Math.round((a & 255) * (1 - amt) + (b & 255) * amt);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

/**
 * Draws the Cluefrog mascot at pixel scale. (x, y) is the point between the feet.
 * Everything is built from pixel ellipses and rects so squash & stretch stays crisp.
 */
export function drawFrog(ctx: CanvasRenderingContext2D, x: number, y: number, skin: Skin, o: FrogDrawOpts) {
  const dir = o.dir ?? 1;
  const pose = o.pose;
  const X = Math.round(x);
  const Y = Math.round(y);

  if (pose === 'swim' && o.waterY != null) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(X - 40, Y - 60, 80, Math.round(o.waterY) - (Y - 60));
    ctx.clip();
  }

  let squash = o.squash ?? 1;
  if (pose === 'idle') squash *= 1 + Math.round(Math.sin(o.t * 2.2) * 0.6) * 0.06;
  if (pose === 'crouch') squash *= 0.78;
  if (pose === 'land') squash *= 0.82;

  const ry = Math.max(3, Math.round(5 * squash));
  const rx = Math.max(6, Math.round(8 / Math.sqrt(squash)));
  const cx = X;
  const cy = Y - ry - 1;
  const top = cy - ry;
  const outline = o.glow ?? skin.outline;
  const hi = mix(skin.body, '#FFFFFF', 0.28);
  const sx = (v: number) => cx + v * dir;

  // ── Back legs / arms behind the body ──
  if (pose === 'jump') {
    line(ctx, sx(-3), cy + 2, sx(-11), cy + 6, outline, 2);
    line(ctx, sx(-3), cy + 1, sx(-10), cy + 5, skin.shade, 2);
    rect(ctx, dir > 0 ? sx(-13) : sx(-11), cy + 6, 3, 1, outline);
  } else if (pose === 'fall') {
    const w = Math.round(Math.sin(o.t * 22) * 2);
    line(ctx, sx(-3), cy, sx(-8), cy - 5 + w, outline, 2);
    line(ctx, sx(-2), cy + ry, sx(-4), Y + 3, skin.shade, 2);
  } else if (pose === 'celebrate') {
    line(ctx, sx(-3), cy, sx(-6), cy - 8, outline, 2);
  }

  // ── Body + eye bumps (the eyes are part of the head silhouette) ──
  const eyeY = top;
  const eyeXs = [sx(-3), sx(3)];
  for (const ex of eyeXs) ellipse(ctx, ex, eyeY, 4, 3, outline);
  ellipse(ctx, cx, cy, rx + 1, ry + 1, outline);
  ellipse(ctx, cx, cy, rx, ry, skin.body);
  for (const ex of eyeXs) {
    ellipse(ctx, ex, eyeY, 3, 2, skin.body);
    rect(ctx, ex - 1, eyeY - 2, 3, 1, hi);
  }
  // lower-back shade and haunch
  rect(ctx, dir > 0 ? cx - rx + 1 : cx + 1, cy + ry - 1, rx - 1, 1, skin.shade);
  if (pose !== 'jump') {
    ellipse(ctx, sx(-4), cy + 2, 3, 2, skin.shade);
  } else ellipse(ctx, sx(-4), cy + 1, 2, 2, skin.shade);
  // belly
  ellipse(ctx, sx(3), cy + ry - 2, Math.max(2, rx - 5), Math.max(1, Math.round(ry * 0.35)), skin.belly);
  // top highlight
  rect(ctx, dir > 0 ? cx - 4 : cx + 1, top + 1, 4, 1, hi);

  // spots accessory
  if (skin.accessory === 'spots') {
    rect(ctx, sx(-4), cy - 2, 2, 1, skin.shade);
    rect(ctx, sx(-1), cy - 3, 1, 1, skin.shade);
    rect(ctx, sx(-5), cy + 1, 1, 1, skin.belly);
  }

  // buoy scarf accessory
  if (skin.accessory === 'buoy-scarf') {
    const by = cy + 1;
    for (let i = -rx + 1; i <= rx - 1; i++) {
      const seg = Math.floor((i + 20) / 3) % 2 === 0;
      rect(ctx, cx + i, by, 1, 2, seg ? '#E05D5D' : '#F2F2E6');
    }
  }

  // ── Mouth & cheeks (tiny, centred between the eyes) ──
  const mx = dir > 0 ? cx : cx - 1;
  const my = top + 3;
  for (const ex of eyeXs) rect(ctx, ex - 1, my - 1, 2, 1, skin.cheek);
  if (pose === 'fall') {
    rect(ctx, mx, my, 2, 2, outline);
  } else if (pose === 'celebrate') {
    rect(ctx, mx - 1, my, 4, 1, outline);
    rect(ctx, mx, my + 1, 2, 1, skin.cheek);
  } else {
    rect(ctx, mx, my, 2, 1, outline);
  }

  // ── Front legs ──
  if (pose === 'jump') {
    line(ctx, sx(4), cy + 2, sx(9), cy + 4, outline, 2);
    line(ctx, sx(4), cy + 1, sx(8), cy + 3, skin.shade, 1);
  } else if (pose === 'fall') {
    const w = Math.round(Math.cos(o.t * 22) * 2);
    line(ctx, sx(3), cy, sx(8), cy - 5 + w, outline, 2);
    line(ctx, sx(3), cy - 1, sx(7), cy - 5 + w, skin.shade, 1);
  } else if (pose === 'celebrate') {
    line(ctx, sx(3), cy, sx(7), cy - 8, outline, 2);
    line(ctx, sx(3), cy - 1, sx(6), cy - 8, skin.shade, 1);
  } else if (pose !== 'swim') {
    // feet on the pad
    rect(ctx, dir > 0 ? cx - rx - 2 : cx + rx - 3, Y, 6, 1, outline);
    rect(ctx, dir > 0 ? cx + 3 : cx - 7, Y, 5, 1, outline);
    const armH = Math.max(1, Y - cy - 2);
    rect(ctx, dir > 0 ? sx(4) : sx(5), cy + 2, 2, armH, outline);
    rect(ctx, dir > 0 ? sx(4) : sx(4), cy + 2, 1, armH, skin.shade);
  }

  // ── Eyes: two-tone square pupils set into the bumps ──
  const blink = pose !== 'fall' && (o.t % 3.7 < 0.12 || (o.t + 1.3) % 7.9 < 0.1);
  const lookY = (o.look ?? 0) > 0.5 ? -1 : 0;
  for (const ex of eyeXs) {
    const px = dir > 0 ? ex - 1 : ex;
    const py = eyeY - 1 + lookY;
    if (pose === 'celebrate') {
      // happy ^ eyes
      rect(ctx, ex - 1, eyeY, 1, 1, outline);
      rect(ctx, ex, eyeY - 1, 1, 1, outline);
      rect(ctx, ex + 1, eyeY, 1, 1, outline);
    } else if (blink) {
      rect(ctx, ex - 1, eyeY, 3, 1, outline);
    } else if (pose === 'fall') {
      // startled: tiny pupils
      rect(ctx, ex, eyeY - 1, 1, 1, '#0B1018');
    } else {
      // glint column toward the back, dark column toward the front
      rect(ctx, px, py, 2, 2, '#0B1018');
      rect(ctx, dir > 0 ? px : px + 1, py, 1, 2, '#3D5A78');
    }
  }

  // ── Head accessories ──
  if (skin.accessory === 'crown') {
    const kx = sx(0) - 2;
    const ky = top - 7;
    rect(ctx, kx, ky + 2, 6, 2, '#F4CC62');
    rect(ctx, kx, ky, 1, 2, '#F4CC62');
    rect(ctx, kx + 2, ky + 1, 2, 1, '#F4CC62');
    rect(ctx, kx + 5, ky, 1, 2, '#F4CC62');
    rect(ctx, kx + 2, ky + 2, 2, 1, '#E05D5D');
    rect(ctx, kx, ky + 4, 6, 1, '#B8902F');
  } else if (skin.accessory === 'sailor') {
    const kx = sx(0) - 3;
    const ky = top - 7;
    rect(ctx, kx + 1, ky, 6, 1, '#F2F2E6');
    rect(ctx, kx, ky + 1, 8, 2, '#F2F2E6');
    rect(ctx, kx, ky + 3, 8, 1, '#2B4C7E');
  } else if (skin.accessory === 'halo') {
    ellipseRing(ctx, sx(0), top - 6, 5, 1, '#E8F6F2');
  }

  if (pose === 'swim' && o.waterY != null) ctx.restore();
}

/** Pixel life buoy (ring) — used in the HUD sprite sheet and the revive animation. */
export function drawBuoy(ctx: CanvasRenderingContext2D, x: number, y: number, r = 5) {
  const X = Math.round(x);
  const Y = Math.round(y);
  ellipse(ctx, X, Y, r + 1, Math.max(2, Math.round(r * 0.55)) + 1, '#2A1414');
  const ry = Math.max(2, Math.round(r * 0.55));
  for (let dy = -ry; dy <= ry; dy++) {
    const hw = Math.round(r * Math.sqrt(Math.max(0, 1 - (dy / (ry + 0.25)) ** 2)));
    for (let dx = -hw; dx <= hw; dx++) {
      const a = Math.atan2(dy / ry, dx / r);
      const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2 === 0;
      ctx.fillStyle = seg ? '#E05D5D' : '#F2F2E6';
      ctx.fillRect(X + dx, Y + dy, 1, 1);
    }
  }
  ellipse(ctx, X, Y, Math.max(1, Math.round(r * 0.45)), Math.max(1, Math.round(ry * 0.4)), '#0C1922');
}
