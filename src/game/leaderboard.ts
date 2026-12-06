/**
 * Leaderboards.
 *
 * Cluefrog never invents other players. Global boards only appear when a
 * backend is configured via VITE_CLUEFROG_API (see server/leaderboard.mjs);
 * otherwise the UI shows clearly-labelled, on-device data only.
 */

export interface BoardEntry {
  playerId: string;
  name: string;
  distance: number;
  perfect?: number;
  timeMs?: number;
  days?: number;
}

export interface ScoreSubmission {
  playerId: string;
  name: string;
  puzzle: number;
  week: string;
  distance: number;
  solved: number;
  perfect: number;
  peak: number;
  timeMs: number;
}

const RAW = (import.meta.env.VITE_CLUEFROG_API as string | undefined)?.trim();
export const API_BASE: string | null = RAW ? RAW.replace(/\/+$/, '') : null;

export function backendAvailable(): boolean {
  return API_BASE !== null;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function fetchDaily(puzzle: number): Promise<BoardEntry[]> {
  if (!API_BASE) return [];
  const data = await getJson<{ entries: BoardEntry[] }>(`/api/daily/${puzzle}`);
  return data.entries;
}

export async function fetchWeekly(week: string): Promise<BoardEntry[]> {
  if (!API_BASE) return [];
  const data = await getJson<{ entries: BoardEntry[] }>(`/api/weekly/${encodeURIComponent(week)}`);
  return data.entries;
}

export async function submitScore(s: ScoreSubmission): Promise<boolean> {
  if (!API_BASE) return false;
  try {
    const res = await fetch(`${API_BASE}/api/scores`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(s),
    });
    return res.ok;
  } catch {
    return false;
  }
}
