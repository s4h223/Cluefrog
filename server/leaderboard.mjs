#!/usr/bin/env node
/**
 * Cluefrog reference leaderboard server — zero dependencies, JSON-file storage.
 *
 *   node server/leaderboard.mjs            # listens on :8787, stores in server/data/scores.json
 *   PORT=9000 DATA_DIR=/var/cluefrog node server/leaderboard.mjs
 *
 * Then build the client with VITE_CLUEFROG_API=http://your-host:8787
 *
 * Endpoints
 *   POST /api/scores            { playerId, name, puzzle, week, distance, solved, perfect, peak, timeMs }
 *   GET  /api/daily/:puzzle     → { entries: [{ playerId, name, distance, perfect, timeMs }] }  (top 100)
 *   GET  /api/weekly/:week      → { entries: [{ playerId, name, distance, days }] }              (top 100)
 *   GET  /api/health
 *
 * Only the first submission per player per puzzle is kept. Scores are validated
 * against the game's rules, but there is no authentication: treat this as a
 * friendly-competition reference, not an anti-cheat system.
 */
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || join(dirname(fileURLToPath(import.meta.url)), 'data');
const FILE = join(DATA_DIR, 'scores.json');
const ORIGIN = process.env.CORS_ORIGIN || '*';
const MAX = 135;
const BASES = [10, 8, 6, 4, 2];

mkdirSync(DATA_DIR, { recursive: true });
/** @type {Record<string, Record<string, any>>} puzzle → playerId → score */
let db = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
let dirty = false;
setInterval(() => {
  if (!dirty) return;
  dirty = false;
  writeFileSync(FILE + '.tmp', JSON.stringify(db));
  renameSync(FILE + '.tmp', FILE);
}, 1000).unref();

/** Every reachable daily distance: sums of base × multiplier over six rounds. */
const REACHABLE = (() => {
  const set = new Set([0]);
  const walk = (round, streak, dist) => {
    if (round === 6) return set.add(dist);
    set.add(dist);
    for (const b of BASES) walk(round + 1, streak + 1, dist + b * (1 + 0.5 * streak));
    walk(round + 1, 0, dist); // fall + revive resets momentum
  };
  walk(0, 0, 0);
  return set;
})();

function clean(s) {
  return String(s ?? '').replace(/[^\w .-]/g, '').trim().slice(0, 16) || 'Frog';
}

function validate(b) {
  if (!b || typeof b !== 'object') return 'bad body';
  if (!/^[a-f0-9]{8,32}$/.test(String(b.playerId))) return 'bad playerId';
  if (!Number.isInteger(b.puzzle) || b.puzzle < 1 || b.puzzle > 100000) return 'bad puzzle';
  if (!/^\d{4}-W\d{2}$/.test(String(b.week))) return 'bad week';
  if (!Number.isFinite(b.distance) || b.distance < 0 || b.distance > MAX || !REACHABLE.has(b.distance)) return 'impossible distance';
  if (!Number.isInteger(b.solved) || b.solved < 0 || b.solved > 6) return 'bad solved';
  if (!Number.isInteger(b.perfect) || b.perfect < 0 || b.perfect > b.solved) return 'bad perfect';
  if (!Number.isFinite(b.timeMs) || b.timeMs < 0 || b.timeMs > 6 * 60000) return 'bad time';
  return null;
}

function send(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': ORIGIN,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  });
  res.end(JSON.stringify(body));
}

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true });

  let m = url.pathname.match(/^\/api\/daily\/(\d+)$/);
  if (req.method === 'GET' && m) {
    const entries = Object.values(db[m[1]] || {})
      .sort((a, b) => b.distance - a.distance || b.perfect - a.perfect || a.timeMs - b.timeMs)
      .slice(0, 100)
      .map(({ playerId, name, distance, perfect, timeMs }) => ({ playerId, name, distance, perfect, timeMs }));
    return send(res, 200, { entries });
  }
  m = url.pathname.match(/^\/api\/weekly\/(\d{4}-W\d{2})$/);
  if (req.method === 'GET' && m) {
    const totals = new Map();
    for (const day of Object.values(db)) {
      for (const s of Object.values(day)) {
        if (s.week !== m[1]) continue;
        const t = totals.get(s.playerId) || { playerId: s.playerId, name: s.name, distance: 0, days: 0 };
        t.distance += s.distance;
        t.days += 1;
        t.name = s.name;
        totals.set(s.playerId, t);
      }
    }
    const entries = [...totals.values()].sort((a, b) => b.distance - a.distance).slice(0, 100);
    return send(res, 200, { entries });
  }
  if (req.method === 'POST' && url.pathname === '/api/scores') {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 4096) req.destroy();
    });
    req.on('end', () => {
      let b;
      try {
        b = JSON.parse(raw);
      } catch {
        return send(res, 400, { error: 'bad json' });
      }
      const err = validate(b);
      if (err) return send(res, 422, { error: err });
      const day = (db[b.puzzle] ||= {});
      if (day[b.playerId]) return send(res, 200, { ok: true, duplicate: true });
      day[b.playerId] = {
        playerId: b.playerId,
        name: clean(b.name),
        week: b.week,
        distance: b.distance,
        solved: b.solved,
        perfect: b.perfect,
        peak: b.peak,
        timeMs: Math.round(b.timeMs),
        at: Date.now(),
      };
      dirty = true;
      return send(res, 201, { ok: true });
    });
    return;
  }
  send(res, 404, { error: 'not found' });
});

server.listen(PORT, () => console.log(`Cluefrog leaderboard on :${PORT} (data: ${FILE})`));
