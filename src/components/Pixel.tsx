import { memo, type JSX } from 'react';

/**
 * Renders a bitmap (array of strings) as a crisp SVG. Each char maps to a colour
 * in `palette`; '.' is transparent. Used for icons and the wordmark.
 */
export const PixelArt = memo(function PixelArt({
  rows,
  palette,
  size = 2,
  className,
  title,
}: {
  rows: string[];
  palette: Record<string, string>;
  size?: number;
  className?: string;
  title?: string;
}) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const rects: JSX.Element[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ' || !palette[ch]) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={palette[ch]} />);
      x += run;
    }
  });
  return (
    <svg
      className={`pixelated ${className ?? ''}`}
      width={w * size}
      height={h * size}
      viewBox={`0 0 ${w} ${h}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {rects}
    </svg>
  );
});

const C = 'currentColor';

const ICONS: Record<string, string[]> = {
  help: ['..###..', '.#...#.', '.....#.', '....#..', '...#...', '.......', '...#...'],
  stats: ['......#', '......#', '....#.#', '....#.#', '..#.#.#', '..#.#.#', '#.#.#.#'],
  trophy: ['#######', '#.###.#', '#.###.#', '.#####.', '...#...', '..###..', '.#####.'],
  sound: ['...#...', '..##.#.', '####..#', '####..#', '####..#', '..##.#.', '...#...'],
  mute: ['...#...', '..##...', '####.#.#', '####..#.', '####.#.#', '..##...', '...#...'],
  gear: ['..#.#..', '.#####.', '##...##', '.#.#.#.', '##...##', '.#####.', '..#.#..'],
  close: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  share: ['....##.', '...#..#', '.##....', '#..#...', '.##....', '...#..#', '....##.'],
  download: ['...#...', '...#...', '...#...', '#..#..#', '.#.#.#.', '..###..', '#######'],
  arrow: ['...#...', '....#..', '#######', '....#..', '...#...'],
  lock: ['.###.', '#...#', '#...#', '#####', '##.##', '##.##', '#####'],
  check: ['......#', '.....#.', '#...#..', '.#.#...', '..#....'],
  flag: ['#####..', '#######', '######.', '#......', '#......', '#......', '#......'],
  practice: ['..#.#..', '.#####.', '#######', '#.###.#', '#######', '.##.##.', '#.....#'],
  key: ['.###...', '#...#..', '#...####', '#...#.#.', '.###....'],
};

export function Icon({ name, size = 2, className, title }: { name: keyof typeof ICONS | string; size?: number; className?: string; title?: string }) {
  const rows = ICONS[name] ?? ICONS.help;
  return <PixelArt rows={rows} palette={{ '#': C }} size={size} className={className} title={title} />;
}

const BUOY_ROWS = [
  '...rrwww...',
  '.wwrrwwwrr.',
  '.ww.....rr.',
  'rr.......ww',
  'rr.......ww',
  'ww.......rr',
  'ww.......rr',
  '.rr.....ww.',
  '.rrwwwrrww.',
  '...wwwrr...',
];

export function BuoyIcon({ used = false, size = 2 }: { used?: boolean; size?: number }) {
  return (
    <PixelArt
      rows={BUOY_ROWS}
      palette={used ? { r: '#2A3440', w: '#1E2832' } : { r: '#E05D5D', w: '#F2F2E6' }}
      size={size}
      title={used ? 'Revive used' : 'Revive available'}
    />
  );
}

export function FrogHead({ size = 2, color = '#94D653' }: { size?: number; color?: string }) {
  return (
    <PixelArt
      rows={['.ooo..ooo.', 'ohhhoohhho', 'obkggggbko', 'obkggggbko', 'oppggggppo', 'ogggmmgggo', 'oggggggggo', '.oooooooo.']}
      palette={{ o: '#24401C', h: '#C4F08A', g: color, b: '#3D5A78', k: '#0B1018', p: '#E58C8C', m: '#13261A' }}
      size={size}
    />
  );
}
