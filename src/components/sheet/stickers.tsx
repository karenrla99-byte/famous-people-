import type { ReactNode } from 'react'

/**
 * 꾸밈 스티커. 인쇄·이미지 저장에서 기기마다 똑같이 보이도록 SVG로 그린다
 * (Windows는 태극기 이모지를 글자로 보여 주기 때문).
 */
export interface Sticker {
  id: string
  name: string
  svg: ReactNode
}

const S = (children: ReactNode, viewBox = '0 0 64 64') => (
  <svg viewBox={viewBox} width="100%" height="100%" aria-hidden>
    {children}
  </svg>
)

function star(cx: number, cy: number, r: number, inner = 0.45, points = 5) {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 === 0 ? r : r * inner
    const a = (Math.PI / points) * i - Math.PI / 2
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

/** 태극기 (간단히 그린 것) */
function Taegukgi() {
  const ang = (Math.atan2(24, 36) * 180) / Math.PI // 대각선 각도
  const bar = (y: number, broken: boolean, key: string) =>
    broken ? (
      <g key={key}>
        <rect x={-6} y={y} width={5.2} height={1.8} />
        <rect x={0.8} y={y} width={5.2} height={1.8} />
      </g>
    ) : (
      <rect key={key} x={-6} y={y} width={12} height={1.8} />
    )
  const tri = (rot: number, pattern: boolean[]) => (
    <g transform={`translate(36 24) rotate(${rot}) translate(0 -19)`} fill="#111">
      {pattern.map((b, i) => bar(-3.6 + i * 2.6, b, String(i)))}
    </g>
  )
  return S(
    <>
      <rect x={1} y={1} width={70} height={46} rx={3} fill="#fff" stroke="#bbb" strokeWidth={1.5} />
      <g transform={`translate(36 24) rotate(${ang})`}>
        <circle r={10} fill="#0047a0" />
        <path d="M-10,0 A10,10 0 0 1 10,0 A5,5 0 0 1 0,0 A5,5 0 0 0 -10,0 Z" fill="#cd2e3a" />
      </g>
      {tri(-90 + ang - 0, [false, false, false])}
      {tri(90 - ang, [true, false, true])}
      {tri(90 + ang, [true, true, true])}
      {tri(-90 - ang, [false, true, false])}
    </>,
    '0 0 72 48',
  )
}

export const STICKERS: Sticker[] = [
  { id: 'star', name: '별', svg: S(<polygon points={star(32, 34, 28)} fill="#ffc107" stroke="#f57f17" strokeWidth={2.5} strokeLinejoin="round" />) },
  {
    id: 'crown',
    name: '왕관',
    svg: S(
      <>
        <path d="M6 50 L10 18 L22 34 L32 12 L42 34 L54 18 L58 50 Z" fill="#ffca28" stroke="#f57f17" strokeWidth={2.5} strokeLinejoin="round" />
        <rect x={6} y={48} width={52} height={8} rx={2} fill="#ffa000" />
        <circle cx={32} cy={38} r={4} fill="#e53935" />
        <circle cx={18} cy={42} r={3} fill="#1e88e5" />
        <circle cx={46} cy={42} r={3} fill="#43a047" />
      </>,
    ),
  },
  {
    id: 'medal',
    name: '메달',
    svg: S(
      <>
        <path d="M18 2 L30 28 L24 30 L10 4 Z" fill="#1e88e5" />
        <path d="M46 2 L34 28 L40 30 L54 4 Z" fill="#e53935" />
        <circle cx={32} cy={42} r={19} fill="#ffc107" stroke="#f57f17" strokeWidth={3} />
        <polygon points={star(32, 43, 10)} fill="#fff8e1" />
      </>,
    ),
  },
  {
    id: 'order',
    name: '훈장',
    svg: S(
      <>
        <polygon points={star(32, 32, 30, 0.72, 8)} fill="#cfd8dc" stroke="#78909c" strokeWidth={2} />
        <circle cx={32} cy={32} r={14} fill="#c62828" stroke="#ffd54f" strokeWidth={3} />
        <polygon points={star(32, 33, 7)} fill="#ffd54f" />
      </>,
    ),
  },
  { id: 'flag', name: '태극기', svg: <Taegukgi /> },
  {
    id: 'mugunghwa',
    name: '무궁화',
    svg: S(
      <>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx={32} cy={16} rx={11} ry={15} fill="#f48fb1" stroke="#ec407a" strokeWidth={1.5} transform={`rotate(${r} 32 32)`} />
        ))}
        <circle cx={32} cy={32} r={8} fill="#c2185b" />
        <circle cx={32} cy={32} r={3} fill="#fff59d" />
      </>,
    ),
  },
  {
    id: 'heart',
    name: '하트',
    svg: S(<path d="M32 56 C8 40 4 26 10 16 C16 6 28 8 32 18 C36 8 48 6 54 16 C60 26 56 40 32 56 Z" fill="#e91e63" stroke="#ad1457" strokeWidth={2.5} />),
  },
  {
    id: 'sparkle',
    name: '반짝이',
    svg: S(
      <>
        <polygon points={star(30, 32, 26, 0.25, 4)} fill="#ffeb3b" stroke="#fbc02d" strokeWidth={2} />
        <polygon points={star(52, 12, 9, 0.3, 4)} fill="#fff176" />
        <polygon points={star(12, 52, 7, 0.3, 4)} fill="#fff176" />
      </>,
    ),
  },
  {
    id: 'clap',
    name: '박수',
    svg: S(
      <>
        <circle cx={32} cy={32} r={29} fill="#fff3e0" stroke="#ffb74d" strokeWidth={2.5} />
        <path d="M22 46 C14 38 16 28 20 22 L28 30 L24 18 C26 14 30 14 32 18 L38 32 L36 16 C38 12 43 13 44 17 L46 38 C46 48 34 54 22 46 Z" fill="#ffcc80" stroke="#e65100" strokeWidth={2} strokeLinejoin="round" />
        <path d="M10 18 L16 22 M8 28 L14 28 M14 10 L18 16" stroke="#e65100" strokeWidth={2.5} strokeLinecap="round" />
      </>,
    ),
  },
  {
    id: 'stamp',
    name: '도장',
    svg: S(
      <>
        <circle cx={32} cy={32} r={28} fill="none" stroke="#d32f2f" strokeWidth={4} />
        <circle cx={32} cy={32} r={22} fill="none" stroke="#d32f2f" strokeWidth={1.5} />
        <text x={32} y={29} textAnchor="middle" fontSize={11} fontWeight={800} fill="#d32f2f">
          참 잘
        </text>
        <text x={32} y={43} textAnchor="middle" fontSize={11} fontWeight={800} fill="#d32f2f">
          했어요
        </text>
      </>,
    ),
  },
]

export const stickerById = (id: string) => STICKERS.find((s) => s.id === id)
