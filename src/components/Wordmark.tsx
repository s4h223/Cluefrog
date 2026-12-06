import { memo } from 'react';

/** Custom pixel wordmark. The O is a frog face; the letters are bespoke 5×7 forms. */
const GLYPHS: Record<string, string[]> = {
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#..#.', '#...#', '#...#'],
  O: ['##...##', '#bk#bk#', '#bk#bk#', '#######', '#p#k#p#', '#######', '.#####.'],
  G: ['.####', '#....', '#....', '#..##', '#...#', '#...#', '.####'],
};

export const Wordmark = memo(function Wordmark({ size = 3, className }: { size?: number; className?: string }) {
  const word = 'CLUEFROG';
  const rects: import('react').JSX.Element[] = [];
  let x = 0;
  const shadow = '#24401C';
  const body = '#94D653';
  const hi = '#C4F08A';
  for (const ch of word) {
    const g = GLYPHS[ch];
    g.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '.') continue;
        const fill = c === 'b' ? '#3D5A78' : c === 'k' ? '#0B1018' : c === 'p' ? '#E58C8C' : y === 0 ? hi : body;
        rects.push(<rect key={`s${x + i}-${y}`} x={x + i + 1} y={y + 1} width={1} height={1} fill={shadow} />);
        rects.push(<rect key={`f${x + i}-${y}`} x={x + i} y={y} width={1} height={1} fill={fill} />);
      }
    });
    x += g[0].length + 1;
  }
  const w = x;
  const h = 8;
  return (
    <svg
      className={`pixelated ${className ?? ''}`}
      width={w * size}
      height={h * size}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Cluefrog"
    >
      {rects.filter((r) => String(r.key).startsWith('s'))}
      {rects.filter((r) => String(r.key).startsWith('f'))}
    </svg>
  );
});
