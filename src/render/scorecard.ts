import type { RoundRecord, Tile } from '../game/run';
import type { Skin } from '../game/skins';
import { MAX_DAILY_DISTANCE, formatMult } from '../game/constants';
import { formatDateKey, formatDuration } from '../game/time';
import { drawFrog } from './frog';
import { drawJourneyMap } from './journey';
import { drawText, textWidth } from './pixelFont';
import { PAL, dot, ellipse, hash1, rect } from './pixel';

export interface ScorecardData {
  puzzle: number;
  practice: boolean;
  dateKey: string;
  distance: number;
  tiles: Tile[];
  peak: number;
  perfect: number;
  solved: number;
  timeMs: number;
  streak: number;
  sunk: boolean;
  records: RoundRecord[];
  skin: Skin;
}

const VW = 270;
const VH = 480;
const SCALE = 4; // → 1080 × 1920 (9:16, story-ready)

const TILE_COL: Record<Tile, [string, string]> = {
  perfect: [PAL.gold, '#B8902F'],
  solved: [PAL.frog, '#5E9E3A'],
  fell: ['#5FA8C8', '#2E6A86'],
  unplayed: ['#253040', '#1A222E'],
};

function shadowText(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, shadow: string, scale: number) {
  drawText(ctx, s, x + Math.max(1, Math.round(scale / 2)), y + Math.max(1, Math.round(scale / 2)), shadow, 'large', scale, 'center');
  drawText(ctx, s, x, y, col, 'large', scale, 'center');
}

export function renderScorecard(d: ScorecardData): HTMLCanvasElement {
  const v = document.createElement('canvas');
  v.width = VW;
  v.height = VH;
  const ctx = v.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // background + stars
  rect(ctx, 0, 0, VW, VH, PAL.bg);
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(hash1(i * 3 + 1) * VW);
    const y = Math.floor(hash1(i * 7 + 2) * VH);
    dot(ctx, x, y, hash1(i) > 0.85 ? '#8A96A0' : '#2E3846');
  }
  // frame
  rect(ctx, 6, 6, VW - 12, 1, '#1C3942');
  rect(ctx, 6, VH - 7, VW - 12, 1, '#1C3942');
  rect(ctx, 6, 6, 1, VH - 12, '#1C3942');
  rect(ctx, VW - 7, 6, 1, VH - 12, '#1C3942');
  for (const [cx, cy] of [[6, 6], [VW - 9, 6], [6, VH - 9], [VW - 9, VH - 9]]) rect(ctx, cx, cy, 3, 3, PAL.frog);

  // wordmark
  shadowText(ctx, 'CLUEFROG', VW / 2, 22, PAL.frog, '#24401C', 3);
  const sub = d.practice ? 'PRACTICE RUN' : `DAILY #${String(d.puzzle).padStart(3, '0')}  ${formatDateKey(d.dateKey)}`;
  drawText(ctx, sub, VW / 2, 52, PAL.muted, 'large', 1, 'center');

  // pond vignette
  const py = 68;
  const ph = 120;
  rect(ctx, 16, py, VW - 32, ph, PAL.bg);
  rect(ctx, 16, py + 62, VW - 32, ph - 62, PAL.pond);
  rect(ctx, 16, py + 62, VW - 32, 2, '#14303A');
  for (let x = 16; x < VW - 16; x++) {
    const h = Math.round(10 + Math.sin(x * 0.08) * 3 + (hash1(Math.floor(x / 9)) > 0.5 ? Math.max(0, 14 - Math.abs((x % 9) - 4) * 3) : 0));
    rect(ctx, x, py + 62 - h, 1, h, PAL.tree);
  }
  ellipse(ctx, VW - 52, py + 22, 13, 13, '#121C28');
  ellipse(ctx, VW - 52, py + 22, 9, 9, PAL.moon);
  ellipse(ctx, VW - 49, py + 24, 3, 2, PAL.moonShade);
  for (let y = py + 66; y < py + ph; y += 3) {
    for (let k = 0; k < 9; k++) {
      const x = 16 + Math.floor(hash1(k * 13 + y) * (VW - 40));
      rect(ctx, x, y, 2 + Math.floor(hash1(k + y) * 5), 1, PAL.water);
    }
    rect(ctx, VW - 56 + Math.round(Math.sin(y) * 2), y, 8, 1, '#4E7076');
  }
  // frog at 3x on a big pad
  const frogCanvas = document.createElement('canvas');
  frogCanvas.width = 48;
  frogCanvas.height = 40;
  const fctx = frogCanvas.getContext('2d')!;
  fctx.imageSmoothingEnabled = false;
  if (!d.sunk) {
    ellipse(fctx, 24, 34, 18, 5, PAL.padDark);
    ellipse(fctx, 24, 33, 17, 5, PAL.pad);
    ellipse(fctx, 22, 32, 13, 3, PAL.padHi);
    ellipse(fctx, 24, 33, 14, 3, PAL.pad);
  }
  drawFrog(fctx, 24, d.sunk ? 38 : 32, d.skin, { pose: d.sunk ? 'swim' : 'celebrate', t: 0.5, waterY: 34 });
  ctx.drawImage(frogCanvas, VW / 2 - 72, py + ph - 112, 144, 120);
  if (d.perfect > 0 && !d.sunk) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 54 + hash1(i) * 14;
      const x = Math.round(VW / 2 + Math.cos(a) * r);
      const y = Math.round(py + 56 + Math.sin(a) * r * 0.5);
      if (y > py + 2 && y < py + ph - 2) rect(ctx, x, y, hash1(i + 9) > 0.6 ? 2 : 1, hash1(i + 9) > 0.6 ? 2 : 1, PAL.gold);
    }
  }

  // distance
  const dist = `${d.distance}M`;
  shadowText(ctx, dist, VW / 2, 200, PAL.gold, '#5A4416', 5);
  drawText(ctx, `OF ${MAX_DAILY_DISTANCE}M`, VW / 2, 246, PAL.muted, 'large', 1, 'center');

  // tiles
  const ts = 28;
  const gap = 6;
  const tx0 = Math.round(VW / 2 - (d.tiles.length * ts + (d.tiles.length - 1) * gap) / 2);
  d.tiles.forEach((t, i) => {
    const x = tx0 + i * (ts + gap);
    const y = 264;
    const [c, dk] = TILE_COL[t];
    rect(ctx, x + 1, y, ts - 2, ts, c);
    rect(ctx, x, y + 1, ts, ts - 2, c);
    rect(ctx, x + 1, y + ts - 3, ts - 2, 3, dk);
    if (t === 'perfect') drawText(ctx, '1', x + ts / 2, y + 9, '#3A2608', 'large', 1, 'center');
    if (t === 'fell') {
      for (const [ox, oy] of [[-4, 2], [4, 2], [0, -3], [-2, -6], [3, -7]]) rect(ctx, x + ts / 2 + ox, y + ts / 2 + oy, 2, 2, '#E4F5F0');
    }
    if (t === 'solved') rect(ctx, x + ts / 2 - 3, y + ts / 2 - 2, 6, 3, '#2E4A1F');
  });

  // journey
  drawJourneyMap(ctx, { x: 18, y: 304, w: VW - 36, h: 58 }, d.records, 0.3);
  rect(ctx, 18, 304, VW - 36, 1, '#1C3942');
  rect(ctx, 18, 361, VW - 36, 1, '#1C3942');

  // stats grid
  const stats: [string, string][] = [
    ['PEAK MOMENTUM', d.peak > 0 ? formatMult(d.peak).toUpperCase() : '0X'],
    ['PERFECT LEAPS', `${d.perfect}/${d.tiles.length}`],
    ['SOLVED', `${d.solved}/${d.tiles.length}`],
    [d.practice ? 'TIME' : 'STREAK', d.practice ? formatDuration(d.timeMs) : `${d.streak} DAY${d.streak === 1 ? '' : 'S'}`],
  ];
  stats.forEach(([label, val], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = col === 0 ? VW * 0.28 : VW * 0.72;
    const y = 376 + row * 34;
    drawText(ctx, label, cx, y, PAL.muted, 'large', 1, 'center');
    drawText(ctx, val, cx, y + 11, PAL.text, 'large', 2, 'center');
  });

  // footer
  const q = 'HOW FAR CAN YOU LEAP?';
  rect(ctx, VW / 2 - textWidth(q) / 2 - 6, 442, textWidth(q) + 12, 13, PAL.frog);
  drawText(ctx, q, VW / 2, 445, PAL.bg, 'large', 1, 'center');
  drawText(ctx, "THINK SMART. LEAP FAR. DON'T FALL.", VW / 2, 461, '#4F5E52', 'large', 1, 'center');

  // upscale crisply
  const out = document.createElement('canvas');
  out.width = VW * SCALE;
  out.height = VH * SCALE;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingEnabled = false;
  octx.drawImage(v, 0, 0, out.width, out.height);
  return out;
}

export async function scorecardBlob(d: ScorecardData): Promise<Blob | null> {
  const c = renderScorecard(d);
  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}
