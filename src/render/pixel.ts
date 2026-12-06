/** Low-level pixel helpers. All coordinates are rounded so nothing anti-aliases. */

export const PAL = {
  bg: '#0B1018',
  sky2: '#0E1520',
  sky3: '#111B27',
  pond: '#101F2B',
  pondDeep: '#0C1922',
  water: '#1C3942',
  waterHi: '#2C5560',
  waterFoam: '#7FB3B0',
  pad: '#386B3D',
  padHi: '#4E8A4C',
  padDark: '#24482A',
  padRim: '#1A3320',
  frog: '#94D653',
  text: '#E4EBD6',
  muted: '#778779',
  gold: '#F4CC62',
  goldDark: '#B8902F',
  danger: '#E05D5D',
  tree: '#0A131B',
  tree2: '#0D1822',
  moon: '#E4EBD6',
  moonShade: '#B9C2A8',
  reed: '#14241C',
  firefly: '#E8F59A',
  flower: '#E9A3B8',
  flowerHi: '#FFE3EC',
  wood: '#5A4430',
  woodHi: '#7A5E42',
} as const;

export function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

/** Filled pixel ellipse, drawn one scanline at a time. */
export function ellipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  const x0 = Math.round(cx);
  const y0 = Math.round(cy);
  const R = Math.max(0.5, ry);
  const iy = Math.ceil(R - 0.5);
  for (let dy = -iy; dy <= iy; dy++) {
    const t = dy / (R + 0.25);
    if (Math.abs(t) > 1) continue;
    const hw = Math.round(rx * Math.sqrt(1 - t * t));
    ctx.fillRect(x0 - hw, y0 + dy, hw * 2 + 1, 1);
  }
}

/** One-pixel ellipse outline (dotted pattern optional). */
export function ellipseRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  dashed = false,
) {
  ctx.fillStyle = color;
  const steps = Math.max(12, Math.round((rx + ry) * 3));
  let lastX = NaN;
  let lastY = NaN;
  for (let i = 0; i < steps; i++) {
    if (dashed && i % 4 >= 2) continue;
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * rx);
    const y = Math.round(cy + Math.sin(a) * ry);
    if (x === lastX && y === lastY) continue;
    ctx.fillRect(x, y, 1, 1);
    lastX = x;
    lastY = y;
  }
}

export function line(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, thick = 1) {
  ctx.fillStyle = color;
  let ax = Math.round(x0);
  let ay = Math.round(y0);
  const bx = Math.round(x1);
  const by = Math.round(y1);
  const dx = Math.abs(bx - ax);
  const dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1;
  const sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 512; guard++) {
    ctx.fillRect(ax, ay, thick, thick);
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ax += sx;
    }
    if (e2 <= dx) {
      err += dx;
      ay += sy;
    }
  }
}

/** Deterministic hash → [0,1). Used for scenery so it is stable while scrolling. */
export function hash1(n: number): number {
  let x = Math.imul(n | 0, 0x27d4eb2d) ^ 0x165667b1;
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

export function hash2(a: number, b: number): number {
  return hash1(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export const ease = {
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};
