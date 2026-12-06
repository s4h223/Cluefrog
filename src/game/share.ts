import { MAX_DAILY_DISTANCE, formatMult } from './constants';
import type { Tile } from './run';
import type { FriendEntry } from './storage';

export const TILE_EMOJI: Record<Tile, string> = {
  perfect: '🟡',
  solved: '🟢',
  fell: '💦',
  unplayed: '⬛',
};

export interface ShareInput {
  puzzle: number;
  distance: number;
  tiles: Tile[];
  peak: number;
  perfect: number;
  practice?: boolean;
  url?: string;
}

export function padPuzzle(n: number): string {
  return String(n).padStart(3, '0');
}

/** Spoiler-free share text. Never includes answers or clue text. */
export function shareText(i: ShareInput): string {
  const lines = [
    i.practice ? `🐸 CLUEFROG PRACTICE` : `🐸 CLUEFROG #${padPuzzle(i.puzzle)}`,
    `Distance: ${i.distance}m / ${MAX_DAILY_DISTANCE}m`,
    i.tiles.map((t) => TILE_EMOJI[t]).join(' '),
    `Peak momentum: ${i.peak > 0 ? formatMult(i.peak) : '0x'}`,
    `Perfect leaps: ${i.perfect}/${i.tiles.length}`,
    'How far can you leap?',
  ];
  if (i.url) lines.push(i.url);
  return lines.join('\n');
}

const EMOJI_TO_TILE: Record<string, Tile> = {
  '🟡': 'perfect',
  '🟢': 'solved',
  '💦': 'fell',
  '⬛': 'unplayed',
};

/** Parse a friend's pasted share text. Returns null if it isn't a Cluefrog result. */
export function parseShareText(text: string): Omit<FriendEntry, 'id' | 'label' | 'addedAt'> | null {
  const num = text.match(/CLUEFROG\s*#\s*(\d+)/i);
  const dist = text.match(/Distance:\s*(\d+)\s*m/i);
  if (!num || !dist) return null;
  const tiles: Tile[] = [];
  for (const ch of Array.from(text)) {
    const t = EMOJI_TO_TILE[ch];
    if (t) tiles.push(t);
  }
  const peak = text.match(/Peak momentum:\s*([\d.]+x)/i)?.[1] ?? '—';
  const perfect = Number(text.match(/Perfect leaps:\s*(\d+)/i)?.[1] ?? 0);
  const distance = Number(dist[1]);
  if (!Number.isFinite(distance) || distance < 0 || distance > MAX_DAILY_DISTANCE) return null;
  return {
    puzzle: Number(num[1]),
    distance,
    tiles: tiles.slice(0, 6),
    peak,
    perfect,
  };
}
