import { MAX_DAILY_DISTANCE, formatMult } from './constants';
import type { Tile } from './run';

export const TILE_EMOJI: Record<Tile, string> = {
  perfect: '🟡',
  solved: '🟢',
  missed: '⬛',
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
