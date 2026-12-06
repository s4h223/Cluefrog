import { useEffect, useRef, type ReactNode } from 'react';
import type { Mode } from '../game/run';
import type { Toast } from '../hooks/useGame';
import { ACHIEVEMENTS_BY_ID } from '../game/achievements';
import { FrogHead, Icon } from './Pixel';
import { Wordmark } from './Wordmark';

export function Modal({
  title,
  onClose,
  children,
  wide = false,
  tone = 'default',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  tone?: 'default' | 'gold';
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <div
      className="fade-in fixed inset-0 z-40 flex items-end justify-center bg-[#05080dcc] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`rise px-corners-4 flex max-h-[92dvh] w-full flex-col bg-panel outline-none ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        style={{ boxShadow: `inset 0 0 0 2px ${tone === 'gold' ? '#B8902F' : '#1E2C38'}` }}
      >
        <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
          <h2 className={`font-pixel text-sm tracking-widest ${tone === 'gold' ? 'text-gold' : 'text-ink'}`}>{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <Icon name="close" size={2} />
          </button>
        </div>
        <div className="scroll-px min-h-0 overflow-y-auto px-4 py-4">{children}</div>
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="mb-4 flex gap-1" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className={`font-pixel px-corners flex-1 px-2 py-2 text-[10px] tracking-widest sm:text-[11px] ${
            value === t.id ? 'bg-frog text-night' : 'bg-night text-muted hover:text-ink'
          }`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Header({
  puzzle,
  mode,
  muted,
  onMode,
  onOpen,
  onToggleMute,
  locked,
}: {
  puzzle: number;
  mode: Mode;
  muted: boolean;
  onMode: (m: Mode) => void;
  onOpen: (m: 'help' | 'stats' | 'board' | 'settings') => void;
  onToggleMute: () => void;
  locked: boolean;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-line bg-night px-2 sm:h-14 sm:px-4">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <span className="hidden sm:block">
          <Wordmark size={3} />
        </span>
        <span className="sm:hidden" aria-label="Cluefrog">
          <FrogHead size={3} />
        </span>
        <span className="font-pixel px-corners bg-water px-1.5 py-0.5 text-[10px] text-ink sm:text-xs">#{String(puzzle).padStart(3, '0')}</span>
      </div>
      <div className="flex items-center gap-0.5 sm:gap-1">
        <div className="mr-1 flex sm:mr-2" role="group" aria-label="Game mode">
          {(['daily', 'practice'] as Mode[]).map((m) => (
            <button
              key={m}
              disabled={locked}
              onClick={() => onMode(m)}
              aria-pressed={mode === m}
              className={`font-pixel px-2 py-1.5 text-[9px] tracking-widest sm:px-3 sm:text-[11px] ${
                mode === m ? (m === 'daily' ? 'bg-frog text-night' : 'bg-gold text-night') : 'bg-night-2 text-muted hover:text-ink'
              } ${locked ? 'cursor-not-allowed opacity-60' : ''}`}
              title={locked ? 'Finish the current leap first' : undefined}
            >
              {m === 'daily' ? 'DAILY' : 'PRACTICE'}
            </button>
          ))}
        </div>
        <button className="btn-icon" onClick={() => onOpen('help')} aria-label="How to play" title="How to play">
          <Icon name="help" size={2} />
        </button>
        <button className="btn-icon" onClick={() => onOpen('stats')} aria-label="Stats and achievements" title="Stats & wardrobe">
          <Icon name="stats" size={2} />
        </button>
        <button className="btn-icon" onClick={() => onOpen('board')} aria-label="Leaderboards" title="Leaderboards">
          <Icon name="trophy" size={2} />
        </button>
        <button className="btn-icon" onClick={onToggleMute} aria-label={muted ? 'Unmute' : 'Mute'} title={muted ? 'Sound off' : 'Sound on'}>
          <Icon name={muted ? 'mute' : 'sound'} size={2} />
        </button>
        <button className="btn-icon hidden sm:inline-grid" onClick={() => onOpen('settings')} aria-label="Settings" title="Settings">
          <Icon name="gear" size={2} />
        </button>
      </div>
    </header>
  );
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col-reverse items-center gap-2 px-3" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pop px-corners max-w-sm bg-night px-4 py-2 text-center"
          style={{ boxShadow: `inset 0 0 0 2px ${t.kind === 'achievement' ? '#F4CC62' : t.kind === 'warn' ? '#E05D5D' : '#94D653'}` }}
        >
          <div className={`font-pixel text-xs tracking-widest ${t.kind === 'achievement' ? 'text-gold' : t.kind === 'warn' ? 'text-danger' : 'text-frog'}`}>{t.title}</div>
          {t.body && <div className="mt-0.5 text-[13px] text-ink/90">{t.body}</div>}
        </div>
      ))}
    </div>
  );
}

export function AchievementBadge({ id, earned, size = 3 }: { id: string; earned: boolean; size?: number }) {
  const a = ACHIEVEMENTS_BY_ID[id];
  const rows: Record<string, string[]> = {
    gold: ['..###..', '.#####.', '##.#.##', '#######', '##.#.##', '.#####.', '..###..'],
    shield: ['#######', '#.....#', '#..#..#', '#.###.#', '.#.#.#.', '..#.#..', '...#...'],
    bolt: ['....##.', '...##..', '..##...', '.#####.', '...##..', '..##...', '.##....'],
    crown: ['#..#..#', '##.#.##', '#######', '#######', '#.#.#.#', '#######', '.......'],
    buoy: ['..###..', '.#...#.', '#.....#', '#.....#', '#.....#', '.#...#.', '..###..'],
    wave: ['.......', '..##...', '.#..#..', '#....##', '.......', '.##..##', '#..##..'],
    drop: ['...#...', '..###..', '.#####.', '#######', '#######', '.#####.', '..###..'],
    hundred: ['.......', '#.###.###', '#.#.#.#.#', '#.#.#.#.#', '#.#.#.#.#', '#.###.###', '.......'],
  };
  const color = earned ? (a.icon === 'gold' || a.icon === 'crown' ? '#F4CC62' : a.icon === 'buoy' ? '#E05D5D' : '#94D653') : '#2A3440';
  const r = rows[a.icon];
  const w = Math.max(...r.map((x) => x.length));
  return (
    <svg className="pixelated" width={w * size} height={7 * size} viewBox={`0 0 ${w} 7`} aria-hidden>
      {r.flatMap((row, y) => Array.from(row).map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} /> : null)))}
    </svg>
  );
}
