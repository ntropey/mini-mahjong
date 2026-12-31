import * as React from 'react';

export type MahjongSuit = 'dots' | 'bamboo' | 'characters' | 'wind' | 'dragon';
export type MahjongGroup = 'season' | 'flower';
export type FaceTheme = 'classic' | 'simple';

export interface TileFaceProps {
  suit: MahjongSuit;
  rank: number | null;
  group: MahjongGroup | null;
  index?: number; // reserved by the engine; not rendered
  theme?: FaceTheme;
  className?: string;
  size?: number; // px, default 44 (iPhone 13 legible)
  'aria-label'?: string;
}

/* ---------- glyph tables ---------- */
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WIND_CN = ['', '東', '南', '西', '北'];
const DRAGON_CN = ['', '中', '發', '白'];
const SEASON_CN = ['', '春', '夏', '秋', '冬'];
const FLOWER_CN = ['', '梅', '蘭', '菊', '竹'];

const WIND_EN = ['', 'East', 'South', 'West', 'North'];
const DRAGON_EN = ['', 'Red dragon', 'Green dragon', 'White dragon'];
const SEASON_EN = ['', 'Spring', 'Summer', 'Autumn', 'Winter'];
const FLOWER_EN = ['', 'Plum', 'Orchid', 'Chrysanthemum', 'Bamboo'];

const DRAGON_COLOR: Record<number, string> = { 1: '#B91C1C', 2: '#15803D', 3: '#FFFFFF' };
const SIMPLE_SUIT_COLOR = {
  dots: '#2563EB',
  bamboo: '#047857',
  characters: '#B45309',
  wind: '#6B21A8',
  dragon: '#A855F7',
};
const SEASON_COLOR = ['#22C55E', '#F59E0B', '#B45309', '#0EA5E9'];
const FLOWER_COLOR = ['#DB2777', '#7C3AED', '#B45309', '#047857'];

/* classic dot arrangements on a 3x3 grid (viewBox 0 0 100 100) */
const DOT_POS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[34, 34], [66, 66]],
  3: [[34, 34], [50, 50], [66, 66]],
  4: [[34, 34], [66, 34], [34, 66], [66, 66]],
  5: [[34, 34], [66, 34], [50, 50], [34, 66], [66, 66]],
  6: [[34, 34], [66, 34], [34, 50], [66, 50], [34, 66], [66, 66]],
  7: [[34, 34], [66, 34], [50, 50], [34, 50], [66, 50], [34, 66], [66, 66]],
  8: [[34, 34], [66, 34], [50, 34], [34, 50], [66, 50], [34, 66], [50, 66], [66, 66]],
  9: [
    [34, 34], [50, 34], [66, 34],
    [34, 50], [50, 50], [66, 50],
    [34, 66], [50, 66], [66, 66],
  ],
};

const T = ({
  x = 50,
  y = 50,
  size = 34,
  fill = 'currentColor',
  children,
}: {
  x?: number;
  y?: number;
  size?: number | string;
  fill?: string;
  children: React.ReactNode;
}) => (
  <text
    x={x}
    y={y}
    text-anchor="middle"
    dominantBaseline="central"
    font-size={size}
    fill={fill}
    style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}
  >
    {children}
  </text>
);

function BambooClassic({ n }: { n: number }) {
  const stalks = Math.min(Math.max(n, 1), 9);
  const step = 86 / stalks;
  return (
    <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
      {Array.from({ length: stalks }).map((_, i) => {
        const x = 14 + i * step + step / 2;
        return (
          <g key={i}>
            <line x1={x} y1="30" x2={x} y2="76" />
            <circle cx={x} cy="44" r="2.1" fill="currentColor" />
            <circle cx={x} cy="60" r="2.1" fill="currentColor" />
          </g>
        );
      })}
      <path
        d="M16 28 Q13 26 16 34"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </g>
  );
}

function renderClassic(suit: MahjongSuit, rank: number | null, group: MahjongGroup | null) {
  /* dots — traditional arrangements */
  if (suit === 'dots' && rank && DOT_POS[rank]) {
    return (
      <g>
        {DOT_POS[rank].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="5.5" fill="currentColor" />
        ))}
      </g>
    );
  }
  /* bamboo — stalks with nodes */
  if (suit === 'bamboo' && rank && rank >= 1 && rank <= 9) {
    return <BambooClassic n={rank} />;
  }
  /* characters — traditional numerals */
  if (suit === 'characters' && rank) {
    return <T>{CN[rank]}</T>;
  }
  /* winds — 東南西北 */
  if (suit === 'wind' && rank) {
    return <T>{WIND_CN[rank]}</T>;
  }
  /* dragons — 中 / 發 / 白 */
  if (suit === 'dragon' && rank) {
    if (rank === 3) {
      return (
        <rect x="40" y="40" width="20" height="20" rx="5" fill="#FFFFFF" stroke="currentColor" stroke-width="1" />
      );
    }
    return <T fill={DRAGON_COLOR[rank]}>{DRAGON_CN[rank]}</T>;
  }
  /* seasons — 春夏秋冬 */
  if (group === 'season' && rank) {
    return <T size={34}>{SEASON_CN[rank]}</T>;
  }
  /* flowers — 梅蘭菊竹 */
  if (group === 'flower' && rank) {
    return <T size={34}>{FLOWER_CN[rank]}</T>;
  }
  return (
    <rect x="45" y="45" width="10" height="10" rx="2" fill="currentColor" opacity="0.35" />
  );
}

const DIAMOND = "M50 36 L64 50 L50 64 L36 50 Z";

function renderSimple(suit: MahjongSuit, rank: number | null, group: MahjongGroup | null) {
  const numeral = (value: string | number, color: string) => (
    <text
      x="50"
      y="50"
      text-anchor="middle"
      dominantBaseline="central"
      font-size="42"
      font-weight="800"
      fill={color}
      style={{ fontFamily: 'var(--font-ui)' }}
    >
      {value}
    </text>
  );

  /* dots — big numeral + dot marker */
  if (suit === 'dots' && rank) {
    return (
      <g>
        {numeral(rank, SIMPLE_SUIT_COLOR.dots)}
        <circle cx="20" cy="20" r="5" fill={SIMPLE_SUIT_COLOR.dots} />
      </g>
    );
  }
  /* bamboo — big numeral + stalk marker */
  if (suit === 'bamboo' && rank) {
    return (
      <g>
        {numeral(rank, SIMPLE_SUIT_COLOR.bamboo)}
        <path
          d="M20 26 V16"
          stroke={SIMPLE_SUIT_COLOR.bamboo}
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <path
          d="M15 20 Q13 18 19 22"
          fill="none"
          stroke={SIMPLE_SUIT_COLOR.bamboo}
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </g>
    );
  }
  /* characters — big numeral + marker */
  if (suit === 'characters' && rank) {
    return (
      <g>
        {numeral(rank, SIMPLE_SUIT_COLOR.characters)}
        <path
          d="M16 16 L24 16 L20 22 Z"
          fill={SIMPLE_SUIT_COLOR.characters}
        />
      </g>
    );
  }
  /* winds — E S W N */
  if (suit === 'wind' && rank) {
    return <T size="40" fill={SIMPLE_SUIT_COLOR.wind}>{WIND_EN[rank][0]}</T>;
  }
  /* dragons — colored geometric diamonds */
  if (suit === 'dragon' && rank) {
    if (rank === 3) {
      return (
        <path d={DIAMOND} fill="none" stroke="currentColor" stroke-width="2.5" />
      );
    }
    return <path d={DIAMOND} fill={DRAGON_COLOR[rank]} />;
  }
  /* seasons — leaf glyphs */
  if (group === 'season' && rank) {
    const color = SEASON_COLOR[rank - 1];
    return (
      <g>
        <path
          d="M50 24 Q34 30 50 56 Q66 30 50 24 Z"
          fill={color}
          stroke="currentColor"
          stroke-width="1"
        />
        <path
          d="M50 24 Q66 30 50 56 Q34 30 50 24 Z"
          fill="none"
          stroke={color}
          stroke-width="1.1"
          opacity="0.55"
          transform="rotate(90 50 50)"
        />
      </g>
    );
  }
  /* flowers — 5-petal glyphs */
  if (group === 'flower' && rank) {
    const color = FLOWER_COLOR[rank - 1];
    const petals = [0, 72, 144, 216, 288].map((a) => (
      <ellipse
        key={a}
        cx="50"
        cy="43"
        rx="3.5"
        ry="6.5"
        fill={color}
        transform={`rotate(${a} 50 50)`}
      />
    ));
    return (
      <g>
        {petals}
        <circle cx="50" cy="50" r="2.5" fill="currentColor" opacity="0.9" />
      </g>
    );
  }
  return (
    <rect x="45" y="45" width="10" height="10" rx="2" fill="currentColor" opacity="0.35" />
  );
}

function accessibleName(suit: MahjongSuit, rank: number | null, group: MahjongGroup | null): string {
  if (group === 'season') return SEASON_EN[rank ?? 0] || 'season tile';
  if (group === 'flower') return FLOWER_EN[rank ?? 0] || 'flower tile';
  if (suit === 'wind') return WIND_EN[rank ?? 0] || 'wind tile';
  if (suit === 'dragon') return DRAGON_EN[rank ?? 0] || 'dragon tile';
  if (rank) return `${rank} ${suit}`;
  return 'tile';
}

export function TileFace({
  suit,
  rank,
  group,
  index,
  theme = 'classic',
  className,
  size = 44,
  'aria-label': ariaLabel,
}: TileFaceProps) {
  void index;
  const body = theme === 'simple' ? renderSimple(suit, rank, group) : renderClassic(suit, rank, group);
  const classes = ['tile-face', `tile-face--${theme}`, className].filter(Boolean).join(' ');
  return (
    <svg
      className={classes}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel ?? accessibleName(suit, rank, group)}
      style={{ color: 'inherit' }}
    >
      {body}
    </svg>
  );
}
