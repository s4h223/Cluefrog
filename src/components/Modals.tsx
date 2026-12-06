import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '../game/achievements';
import { MAX_DAILY_DISTANCE } from '../game/constants';
import { API_BASE, backendAvailable, fetchDaily, fetchWeekly, type BoardEntry } from '../game/leaderboard';
import { SKINS, type Skin } from '../game/skins';
import { parseShareText, TILE_EMOJI } from '../game/share';
import { clearAllData, loadFriends, saveFriends, type FriendEntry, type MotionPref, type Settings } from '../game/storage';
import { formatDateKey } from '../game/time';
import type { Game } from '../hooks/useGame';
import { drawFrog } from '../render/frog';
import { ellipse } from '../render/pixel';
import { AchievementBadge, Modal, Tabs } from './Chrome';
import { BuoyIcon, Icon } from './Pixel';

const pad3 = (n: number) => String(n).padStart(3, '0');

// ───────────────────────────── Help ─────────────────────────────

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="HOW TO PLAY" onClose={onClose}>
      <div className="space-y-4 text-[14px] leading-relaxed text-ink/90">
        <p>
          Every day, everyone gets the same <b className="text-ink">six riddles</b>. Each one is a leap across the pond. Get as far as you can.
        </p>
        <div>
          <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-frog">CLUES COST DISTANCE</h3>
          <p>Each riddle has 60 seconds and five clues, from cryptic to obvious. Answer early for a longer leap:</p>
          <div className="mt-2 grid grid-cols-5 gap-1 text-center">
            {[10, 8, 6, 4, 2].map((d, i) => (
              <div key={d} className={`px-corners py-1.5 ${i === 0 ? 'bg-gold text-night' : 'bg-water text-ink'}`}>
                <div className="font-pixel text-[9px] opacity-70">{i + 1} CLUE{i ? 'S' : ''}</div>
                <div className="font-pixel text-sm">{d}M</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-frog">MOMENTUM MULTIPLIES</h3>
          <p>
            Each correct answer in a row adds <b className="text-ink">+0.5x</b>: 1x → 1.5x → 2x → 2.5x → 3x → 3.5x. Six first-clue answers in a row is the
            perfect <b className="text-gold">{MAX_DAILY_DISTANCE}m</b>.
          </p>
        </div>
        <div>
          <h3 className="font-pixel mb-2 flex items-center gap-2 text-[11px] tracking-widest text-danger">
            <BuoyIcon size={1} /> DON&apos;T FALL
          </h3>
          <p>
            A wrong answer or an empty clock drops you in the water. You get <b className="text-ink">one buoy a day</b>: it keeps your distance but resets momentum
            to 1x and scores nothing for that riddle. Fall a second time and today&apos;s run is over.
          </p>
        </div>
        <div>
          <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-frog">ANSWERS</h3>
          <p>
            Capitals, spaces, punctuation and “a/the” don&apos;t matter. Common synonyms count, and small typos in longer words are forgiven. After every
            round you&apos;ll see the answer and how each clue points to it.
          </p>
        </div>
        <p className="text-muted">
          A new pond appears at local midnight. Practice mode is unlimited and never affects your stats.
        </p>
      </div>
    </Modal>
  );
}

// ───────────────────────────── Frog preview ─────────────────────────────

export function FrogPreview({ skin, size = 3, pose = 'idle' }: { skin: Skin; size?: number; pose?: 'idle' | 'celebrate' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, c.width, c.height);
      ellipse(ctx, 16, 25, 13, 4, '#24482A');
      ellipse(ctx, 16, 24, 12, 3, '#386B3D');
      drawFrog(ctx, 16, 23, skin, { pose, t: t + 0.4 });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [skin, pose]);
  return <canvas ref={ref} width={32} height={30} className="pixelated" style={{ width: 32 * size, height: 30 * size }} />;
}

// ───────────────────────────── Stats / achievements / wardrobe ─────────────────────────────

type StatsTab = 'stats' | 'achievements' | 'wardrobe';

export function StatsModal({ game, onClose, initial = 'stats' }: { game: Game; onClose: () => void; initial?: StatsTab }) {
  const [tab, setTab] = useState<StatsTab>(initial);
  const { stats, profile, history, actions } = game;
  const recent = Object.values(history)
    .sort((a, b) => b.puzzle - a.puzzle)
    .slice(0, 7);
  const maxDist = Math.max(1, ...stats.distribution);
  const distLabels = ['1 CLUE', '2', '3', '4', '5', 'FELL'];

  return (
    <Modal title="YOUR POND" onClose={onClose} wide>
      <Tabs
        tabs={[
          { id: 'stats', label: 'STATS' },
          { id: 'achievements', label: 'ACHIEVEMENTS' },
          { id: 'wardrobe', label: 'WARDROBE' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'stats' && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[
              ['PLAYED', stats.played],
              ['STREAK', stats.currentStreak],
              ['MAX STREAK', stats.maxStreak],
              ['BEST', `${stats.best}M`],
              ['AVERAGE', `${stats.average}M`],
              ['PERFECT', stats.perfectTotal],
            ].map(([l, v]) => (
              <div key={l as string} className="px-corners bg-night px-2 py-2 text-center shadow-[inset_0_0_0_2px_#1E2C38]">
                <div className={`font-pixel text-xl ${l === 'BEST' ? 'text-gold' : 'text-ink'}`}>{v}</div>
                <div className="font-pixel text-[8px] tracking-widest text-muted">{l}</div>
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-muted">HOW YOU LEAP · ALL ROUNDS</h3>
            <div className="space-y-1">
              {stats.distribution.map((n, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="font-pixel w-14 text-right text-[10px] text-muted">{distLabels[i]}</span>
                  <div className="flex-1">
                    <div
                      className="font-pixel h-5 px-1.5 text-right text-[10px] leading-5"
                      style={{
                        width: `${Math.max(6, (n / maxDist) * 100)}%`,
                        background: i === 0 ? '#F4CC62' : i === 5 ? '#5FA8C8' : '#386B3D',
                        color: i === 0 ? '#0B1018' : '#E4EBD6',
                      }}
                    >
                      {n}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-muted">
              THIS WEEK · {stats.weekKey} · <span className="text-gold">{stats.weekDistance}M</span>
            </h3>
            <div className="grid grid-cols-7 gap-1">
              {stats.weekDays.map((d, i) => (
                <div key={d.dateKey} className="px-corners bg-night py-1.5 text-center shadow-[inset_0_0_0_2px_#1E2C38]">
                  <div className="font-pixel text-[8px] text-muted">{['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i]}</div>
                  <div className={`font-pixel text-xs ${d.distance == null ? 'text-dim' : 'text-ink'}`}>{d.distance == null ? '—' : d.distance}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-muted">RECENT RUNS</h3>
            {recent.length === 0 ? (
              <p className="text-sm text-muted">No daily runs yet. Today&apos;s pond is waiting.</p>
            ) : (
              <ul className="space-y-1">
                {recent.map((r) => (
                  <li key={r.puzzle} className="flex items-center justify-between gap-2 bg-night px-3 py-1.5 text-sm">
                    <span className="font-pixel text-[11px] text-muted">
                      #{pad3(r.puzzle)} <span className="hidden sm:inline">· {formatDateKey(r.dateKey)}</span>
                    </span>
                    <span className="tracking-[0.2em]">{r.tiles.map((t) => TILE_EMOJI[t]).join('')}</span>
                    <span className="font-pixel text-gold">{r.distance}M</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-[12px] text-muted">Stats are stored on this device only. Practice runs are never counted.</p>
        </div>
      )}
      {tab === 'achievements' && (
        <div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const earned = !!profile.unlocked[a.id];
              const skin = SKINS.find((s) => s.unlock === a.id);
              return (
                <li key={a.id} className={`px-corners flex items-center gap-3 bg-night p-3 ${earned ? '' : 'opacity-70'}`} style={{ boxShadow: `inset 0 0 0 2px ${earned ? '#5E7A2E' : '#1E2C38'}` }}>
                  <AchievementBadge id={a.id} earned={earned} size={4} />
                  <div className="min-w-0">
                    <div className={`font-pixel text-xs ${earned ? 'text-gold' : 'text-ink'}`}>{a.name.toUpperCase()}</div>
                    <div className="text-[13px] leading-snug text-muted">{a.description}</div>
                    {skin && <div className="font-pixel mt-0.5 text-[9px] tracking-widest text-frog">UNLOCKS: {skin.name.toUpperCase()}</div>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] text-muted">Achievements are earned in daily runs only. Cosmetics never change gameplay.</p>
        </div>
      )}
      {tab === 'wardrobe' && (
        <div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SKINS.map((s) => {
              const owned = !s.unlock || !!profile.unlocked[s.unlock];
              const selected = profile.skin === s.id;
              return (
                <li key={s.id}>
                  <button
                    disabled={!owned}
                    onClick={() => actions.updateProfile({ ...profile, skin: s.id })}
                    className={`px-corners flex w-full flex-col items-center gap-1 bg-night p-2 text-center ${owned ? 'hover:bg-[#122130]' : 'cursor-not-allowed'}`}
                    style={{ boxShadow: `inset 0 0 0 2px ${selected ? '#94D653' : '#1E2C38'}` }}
                    aria-pressed={selected}
                  >
                    <div className={owned ? '' : 'opacity-25 grayscale'}>
                      <FrogPreview skin={s} size={3} />
                    </div>
                    <div className={`font-pixel text-[11px] ${selected ? 'text-frog' : 'text-ink'}`}>{s.name.toUpperCase()}</div>
                    <div className="text-[11px] leading-tight text-muted">
                      {owned ? s.blurb : <span className="inline-flex items-center gap-1"><Icon name="lock" size={1} /> {ACHIEVEMENTS.find((a) => a.id === s.unlock)?.name}</span>}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Modal>
  );
}

// ───────────────────────────── Leaderboards ─────────────────────────────

type BoardTab = 'daily' | 'weekly' | 'friends';

export function LeaderboardModal({ game, onClose }: { game: Game; onClose: () => void }) {
  const [tab, setTab] = useState<BoardTab>('daily');
  const { daily, stats, profile, history } = game;
  const today = history[daily.puzzleNumber];
  const [entries, setEntries] = useState<BoardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const online = backendAvailable();

  useEffect(() => {
    if (!online || tab === 'friends') return;
    setEntries(null);
    setError(null);
    const p = tab === 'daily' ? fetchDaily(daily.puzzleNumber) : fetchWeekly(stats.weekKey);
    p.then(setEntries).catch((e: Error) => setError(e.message));
  }, [online, tab, daily.puzzleNumber, stats.weekKey]);

  return (
    <Modal title="LEADERBOARDS" onClose={onClose} wide>
      <Tabs
        tabs={[
          { id: 'daily', label: `DAILY #${pad3(daily.puzzleNumber)}` },
          { id: 'weekly', label: 'WEEKLY' },
          { id: 'friends', label: 'FRIENDS' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab !== 'friends' && !online && (
        <div className="space-y-3">
          <div className="px-corners bg-night p-3 text-[13px] leading-relaxed text-muted shadow-[inset_0_0_0_2px_#B8902F]">
            <div className="font-pixel mb-1 text-[11px] tracking-widest text-gold">OFFLINE MODE · NO SERVER CONNECTED</div>
            Global rankings need a leaderboard server, and this copy of Cluefrog isn&apos;t connected to one. Rather than show made-up players, the board below
            only contains <b className="text-ink">your own results on this device</b>. Hosts can enable global boards by running <code className="text-ink">server/leaderboard.mjs</code> and
            setting <code className="text-ink">VITE_CLUEFROG_API</code>.
          </div>
          {tab === 'daily' ? (
            <BoardTable
              rows={today ? [{ playerId: profile.playerId, name: profile.nickname, distance: today.distance, perfect: today.perfect, timeMs: today.timeMs }] : []}
              me={profile.playerId}
              empty="Finish today's run to post your distance here."
            />
          ) : (
            <BoardTable
              rows={stats.weekDistance > 0 ? [{ playerId: profile.playerId, name: profile.nickname, distance: stats.weekDistance, days: stats.weekDays.filter((d) => d.distance != null).length }] : []}
              me={profile.playerId}
              weekly
              empty="No daily runs yet this week."
            />
          )}
        </div>
      )}
      {tab !== 'friends' && online && (
        <div className="space-y-2">
          <p className="font-pixel text-[10px] tracking-widest text-muted">LIVE · {API_BASE}</p>
          {error && <p className="text-sm text-danger">Couldn&apos;t reach the leaderboard ({error}).</p>}
          {!error && entries === null && <p className="font-pixel blink text-xs text-muted">LOADING…</p>}
          {entries && (
            <BoardTable rows={entries} me={profile.playerId} weekly={tab === 'weekly'} empty={tab === 'daily' ? 'Nobody has finished this puzzle yet. Be first.' : 'No scores this week yet.'} />
          )}
        </div>
      )}
      {tab === 'friends' && <FriendsTab game={game} />}
    </Modal>
  );
}

function BoardTable({ rows, me, weekly = false, empty }: { rows: BoardEntry[]; me: string; weekly?: boolean; empty: string }) {
  if (!rows.length) return <p className="py-4 text-center text-sm text-muted">{empty}</p>;
  return (
    <ol className="space-y-1">
      {rows.map((r, i) => (
        <li
          key={r.playerId}
          className={`flex items-center gap-3 px-3 py-2 ${r.playerId === me ? 'bg-[#16260F] shadow-[inset_0_0_0_2px_#5E9E3A]' : 'bg-night'}`}
        >
          <span className={`font-pixel w-6 text-right text-xs ${i === 0 ? 'text-gold' : 'text-muted'}`}>{i + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-ink">
            {r.name}
            {r.playerId === me && <span className="font-pixel ml-2 text-[9px] text-frog">YOU</span>}
          </span>
          {weekly ? (
            <span className="font-pixel text-[10px] text-muted">{r.days ?? 0}D</span>
          ) : (
            r.perfect != null && <span className="font-pixel text-[10px] text-muted">{r.perfect}★</span>
          )}
          <span className="font-pixel w-16 text-right text-gold">{r.distance}M</span>
        </li>
      ))}
    </ol>
  );
}

function FriendsTab({ game }: { game: Game }) {
  const { daily, history, profile } = game;
  const [friends, setFriends] = useState<FriendEntry[]>(() => loadFriends());
  const [text, setText] = useState('');
  const [label, setLabel] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const mine = history[daily.puzzleNumber];
  const todays = friends.filter((f) => f.puzzle === daily.puzzleNumber).sort((a, b) => b.distance - a.distance);
  const older = friends.filter((f) => f.puzzle !== daily.puzzleNumber).sort((a, b) => b.puzzle - a.puzzle).slice(0, 10);

  const add = () => {
    const parsed = parseShareText(text);
    if (!parsed) {
      setErr("That doesn't look like a Cluefrog result. Paste the whole share message.");
      return;
    }
    const entry: FriendEntry = { ...parsed, id: `${Date.now()}`, label: label.trim() || 'Friend', addedAt: Date.now() };
    const next = [entry, ...friends].slice(0, 60);
    saveFriends(next);
    setFriends(next);
    setText('');
    setLabel('');
    setErr(null);
  };
  const remove = (id: string) => {
    const next = friends.filter((f) => f.id !== id);
    saveFriends(next);
    setFriends(next);
  };

  return (
    <div className="space-y-4">
      <p className="text-[13px] leading-relaxed text-muted">
        Compare without an account: paste a friend&apos;s shared result and it&apos;s saved on this device next to yours.
      </p>
      <div className="space-y-2">
        <textarea
          className="px-input h-28 w-full resize-none text-[13px] normal-case tracking-normal"
          placeholder={'🐸 CLUEFROG #001\nDistance: 112m / 135m\n…'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex gap-2">
          <input className="px-input min-w-0 flex-1 text-sm normal-case tracking-normal" placeholder="Friend's name" value={label} maxLength={20} onChange={(e) => setLabel(e.target.value)} />
          <button className="btn btn-primary px-corners text-xs" onClick={add} disabled={!text.trim()}>
            ADD
          </button>
        </div>
        {err && <p className="text-sm text-danger">{err}</p>}
      </div>
      <div>
        <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-muted">PUZZLE #{pad3(daily.puzzleNumber)}</h3>
        <ul className="space-y-1">
          <FriendRow name={`${profile.nickname} (you)`} distance={mine?.distance ?? null} tiles={mine?.tiles.map((t) => TILE_EMOJI[t]).join('') ?? ''} highlight />
          {todays.map((f) => (
            <FriendRow
              key={f.id}
              name={f.label}
              distance={f.distance}
              tiles={f.tiles.map((t) => TILE_EMOJI[t]).join('')}
              diff={mine ? mine.distance - f.distance : null}
              onRemove={() => remove(f.id)}
            />
          ))}
          {todays.length === 0 && <li className="px-3 py-2 text-sm text-muted">No friends added for today yet.</li>}
        </ul>
      </div>
      {older.length > 0 && (
        <div>
          <h3 className="font-pixel mb-2 text-[11px] tracking-widest text-muted">EARLIER</h3>
          <ul className="space-y-1">
            {older.map((f) => {
              const m = history[f.puzzle];
              return (
                <FriendRow
                  key={f.id}
                  name={`${f.label} · #${pad3(f.puzzle)}`}
                  distance={f.distance}
                  tiles={f.tiles.map((t) => TILE_EMOJI[t]).join('')}
                  diff={m ? m.distance - f.distance : null}
                  onRemove={() => remove(f.id)}
                />
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function FriendRow({ name, distance, tiles, diff = null, highlight = false, onRemove }: { name: string; distance: number | null; tiles: string; diff?: number | null; highlight?: boolean; onRemove?: () => void }) {
  return (
    <li className={`flex items-center gap-2 px-3 py-2 ${highlight ? 'bg-[#16260F]' : 'bg-night'}`}>
      <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
      <span className="hidden tracking-[0.15em] sm:inline">{tiles}</span>
      {diff != null && (
        <span className={`font-pixel w-12 text-right text-[10px] ${diff > 0 ? 'text-frog' : diff < 0 ? 'text-danger' : 'text-muted'}`}>
          {diff > 0 ? `+${diff}` : diff}
        </span>
      )}
      <span className="font-pixel w-14 text-right text-gold">{distance == null ? '—' : `${distance}M`}</span>
      {onRemove && (
        <button className="btn-icon h-6 w-6" onClick={onRemove} aria-label={`Remove ${name}`}>
          <Icon name="close" size={1} />
        </button>
      )}
    </li>
  );
}

// ───────────────────────────── Settings ─────────────────────────────

export function SettingsModal({
  game,
  settings,
  onSettings,
  onClose,
}: {
  game: Game;
  settings: Settings;
  onSettings: (s: Settings) => void;
  onClose: () => void;
}) {
  const { profile, actions } = game;
  const [name, setName] = useState(profile.nickname);
  const [confirm, setConfirm] = useState(false);
  const motionOpts: { id: MotionPref; label: string }[] = [
    { id: 'system', label: 'SYSTEM' },
    { id: 'reduce', label: 'REDUCED' },
    { id: 'full', label: 'FULL' },
  ];
  return (
    <Modal title="SETTINGS" onClose={onClose}>
      <div className="space-y-5">
        <Row label="SOUND" hint="Chiptune effects">
          <button className={`btn px-corners text-xs ${settings.muted ? 'btn-ghost' : 'btn-primary'}`} onClick={() => onSettings({ ...settings, muted: !settings.muted })}>
            <Icon name={settings.muted ? 'mute' : 'sound'} size={2} /> {settings.muted ? 'OFF' : 'ON'}
          </button>
        </Row>
        <Row label="MOTION" hint="Reduced motion removes shake, flashes and most particles">
          <div className="flex">
            {motionOpts.map((o) => (
              <button
                key={o.id}
                className={`font-pixel px-2 py-2 text-[10px] tracking-widest ${settings.motion === o.id ? 'bg-frog text-night' : 'bg-night text-muted hover:text-ink'}`}
                onClick={() => onSettings({ ...settings, motion: o.id })}
                aria-pressed={settings.motion === o.id}
              >
                {o.label}
              </button>
            ))}
          </div>
        </Row>
        <Row label="NAME" hint="Shown on leaderboards and friend comparisons">
          <div className="flex gap-2">
            <input
              className="px-input w-36 text-sm normal-case tracking-normal"
              value={name}
              maxLength={16}
              onChange={(e) => setName(e.target.value.replace(/[^\w .-]/g, ''))}
            />
            <button
              className="btn btn-ghost px-corners text-xs"
              disabled={!name.trim() || name.trim() === profile.nickname}
              onClick={() => actions.updateProfile({ ...profile, nickname: name.trim() })}
            >
              SAVE
            </button>
          </div>
        </Row>
        <div className="border-t-2 border-line pt-4">
          <h3 className="font-pixel mb-1 text-[11px] tracking-widest text-muted">DATA</h3>
          <p className="mb-2 text-[13px] text-muted">
            Everything is stored in this browser. No account needed. Player id: <code className="text-ink">{profile.playerId.slice(0, 8)}</code>
          </p>
          {!confirm ? (
            <button className="btn btn-ghost px-corners text-xs" onClick={() => setConfirm(true)}>
              ERASE ALL DATA
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-danger">Erase stats, streaks, unlocks and today&apos;s run?</span>
              <button
                className="btn btn-danger px-corners text-xs"
                onClick={() => {
                  clearAllData();
                  location.reload();
                }}
              >
                YES, ERASE
              </button>
              <button className="btn btn-ghost px-corners text-xs" onClick={() => setConfirm(false)}>
                CANCEL
              </button>
            </div>
          )}
        </div>
        <p className="font-pixel text-center text-[9px] tracking-widest text-dim">CLUEFROG · THINK SMART. LEAP FAR. DON&apos;T FALL.</p>
      </div>
    </Modal>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="font-pixel text-xs tracking-widest text-ink">{label}</div>
        <div className="text-[12px] text-muted">{hint}</div>
      </div>
      {children}
    </div>
  );
}

