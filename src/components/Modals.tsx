import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '../game/achievements';
import { MAX_DAILY_DISTANCE } from '../game/constants';
import { SKINS, type Skin } from '../game/skins';
import { TILE_EMOJI } from '../game/share';
import { clearAllData, type MotionPref, type Settings } from '../game/storage';
import { formatDateKey } from '../game/time';
import type { Game } from '../hooks/useGame';
import { drawFrog } from '../render/frog';
import { ellipse } from '../render/pixel';
import { AchievementBadge, Modal, Tabs } from './Chrome';
import { Icon } from './Pixel';

const pad3 = (n: number) => String(n).padStart(3, '0');

// ───────────────────────────── Help ─────────────────────────────

export function HelpModal({ onClose }: { onClose: () => void }) {
  const rules = [
    ['6 RIDDLES', 'Same six for everyone, every day. Each correct answer is a leap across the pond.'],
    ['FEWER CLUES = FARTHER', 'Solve on clue 1 for 10m. Each new clue shortens the leap.'],
    ['WRONG GUESSES', 'Keep guessing until you get it — each miss costs 2m off that leap.'],
    ['60 SECONDS', "Run out of time and you don't leap for that riddle. Then it's on to the next."],
    ['MOMENTUM', 'Correct answers in a row multiply your leap: 1x, 1.5x, 2x… up to 3.5x.'],
  ];
  return (
    <Modal title="HOW TO PLAY" onClose={onClose}>
      <ul className="space-y-3">
        {rules.map(([k, t]) => (
          <li key={k}>
            <div className="font-pixel text-[11px] tracking-widest text-frog">{k}</div>
            <p className="text-[14px] leading-snug text-ink/90">{t}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[13px] text-muted">New riddles every day at midnight. Max distance: {MAX_DAILY_DISTANCE}m.</p>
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
  const distLabels = ['1 CLUE', '2', '3', '4', '5', 'MISSED'];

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
                        background: i === 0 ? '#F4CC62' : i === 5 ? '#3A4654' : '#386B3D',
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
  void game;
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
        <div className="border-t-2 border-line pt-4">
          <h3 className="font-pixel mb-1 text-[11px] tracking-widest text-muted">DATA</h3>
          <p className="mb-2 text-[13px] text-muted">
            Everything is saved in this browser. No account needed.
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

