import type { Riddle } from './puzzles/types';

/**
 * Answer validation. Deterministic and forgiving of formatting:
 * case, accents, punctuation, spacing, articles, simple plurals and small typos.
 */

const FILLER_PREFIXES = [
  "it's ", 'it is ', 'its ', 'is it ', 'i think ', 'maybe ', 'answer ', 'the answer is ',
];
const ARTICLES = ['the ', 'a ', 'an ', 'your ', 'my '];

export function normalize(input: string): string {
  let s = input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/&/g, ' and ')
    .trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of FILLER_PREFIXES) {
      if (s.startsWith(p)) {
        s = s.slice(p.length).trim();
        changed = true;
      }
    }
  }
  s = s.replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
  for (const a of ARTICLES) {
    if (s.startsWith(a) && s.length > a.length) {
      s = s.slice(a.length);
      break;
    }
  }
  return s.trim();
}

/** Compact form: no spaces. "wi fi" → "wifi", "leap year" → "leapyear". */
export function compact(s: string): string {
  return normalize(s).replace(/ /g, '');
}

function singular(s: string): string {
  if (s.length > 4 && s.endsWith('ies')) return s.slice(0, -3) + 'y';
  if (s.length > 4 && /(ches|shes|xes|sses)$/.test(s)) return s.slice(0, -2);
  if (s.length > 3 && s.endsWith('s') && !s.endsWith('ss')) return s.slice(0, -1);
  return s;
}

/** Optimal string alignment distance (Levenshtein + adjacent transpositions). */
export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const d: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

/** Allowed typos by answer length. Short words must be exact to avoid accepting other words. */
export function typoAllowance(len: number): number {
  if (len <= 5) return 0;
  if (len <= 8) return 1;
  return 2;
}

export function candidateForms(riddle: Riddle): string[] {
  const forms = new Set<string>();
  for (const raw of [riddle.answer, ...(riddle.accept ?? [])]) {
    const c = compact(raw);
    if (c) {
      forms.add(c);
      forms.add(singular(c));
    }
  }
  return [...forms];
}

export type MatchKind = 'exact' | 'fuzzy' | 'none';

export function checkAnswer(riddle: Riddle, guess: string): MatchKind {
  const g = compact(guess);
  if (!g) return 'none';
  const gs = singular(g);
  const rejects = new Set((riddle.reject ?? []).map(compact));
  if (rejects.has(g) || rejects.has(gs)) return 'none';
  const forms = candidateForms(riddle);
  if (forms.includes(g) || forms.includes(gs)) return 'exact';
  for (const f of forms) {
    const allow = typoAllowance(f.length);
    if (allow === 0) continue;
    // Typos are forgiven only when the first letter matches — "watch" is not "match".
    if (g[0] !== f[0]) continue;
    if (editDistance(g, f) <= allow || editDistance(gs, f) <= allow) return 'fuzzy';
  }
  return 'none';
}

export function isCorrect(riddle: Riddle, guess: string): boolean {
  return checkAnswer(riddle, guess) !== 'none';
}
