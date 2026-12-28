import type { ReactNode } from 'react'
import type { Person } from '../data/types'

/**
 * 직접 그린 그림 (SVG). 사람 얼굴은 그리지 않고, 그 사람과 관련된 물건을 그린다.
 * 굵은 남색 선 + 평평한 색 — 모든 그림이 같은 손맛을 내도록.
 */
export type ArtName =
  | 'follow' | 'search' | 'copyright'
  | 'help-low' | 'help-mid' | 'help-high'
  | 'defend' | 'shine' | 'sport' | 'art' | 'music' | 'writing' | 'invent' | 'gangneung'
  | 'turtle-ship' | 'hangul' | 'flag' | 'book' | 'ball' | 'skate'
  | 'insects' | 'bamboo-book' | 'story-book' | 'poem'
  | 'who' | 'whenWhere' | 'job' | 'deed' | 'great'
  | 'quiz' | 'sheet' | 'camera' | 'trophy' | 'link' | 'check'

const C = {
  ink: '#26365f',
  navy: '#324E90',
  sky: '#53A2C7',
  skyL: '#cde7f2',
  lime: '#CFD661',
  limeL: '#eef2b5',
  cream: '#FBFDD8',
  sun: '#FFCE4A',
  coral: '#F28C6B',
  white: '#ffffff',
}

const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r
    const a = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}
const Sparkle = ({ x, y, r = 6, fill = C.sun }: { x: number; y: number; r?: number; fill?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={fill} />
)
const Tile = ({ x, y, ch, fill, rot = 0 }: { x: number; y: number; ch: string; fill: string; rot?: number }) => (
  <g transform={`rotate(${rot} ${x + 19} ${y + 19})`}>
    <rect x={x} y={y} width={38} height={38} rx={8} fill={fill} />
    <text x={x + 19} y={y + 28} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.ink} stroke="none">{ch}</text>
  </g>
)
const Book = () => (
  <>
    <path d="M14 46V94Q38 86 60 96Q82 86 106 94V46" fill={C.sky} />
    <path d="M18 40Q40 32 60 42V90Q40 80 18 88Z" fill={C.white} />
    <path d="M102 40Q80 32 60 42V90Q80 80 102 88Z" fill={C.cream} />
    <path d="M27 52Q38 48 50 53M27 62Q38 58 50 63M27 72Q38 68 50 73M70 53Q82 48 93 52M70 63Q82 58 93 62" fill="none" strokeWidth={2.4} />
  </>
)

const ART: Record<ArtName, ReactNode> = {
  follow: (
    <>
      <Book />
      <path d="M78 26Q86 18 94 26M74 18Q86 6 98 18" fill="none" stroke={C.coral} strokeWidth={4} />
      <Sparkle x={30} y={22} r={8} />
    </>
  ),
  search: (
    <>
      <rect x={20} y={18} width={60} height={74} rx={6} fill={C.white} transform="rotate(-8 50 55)" />
      <path d="M30 38h30M30 50h38M30 62h24" fill="none" strokeWidth={2.4} transform="rotate(-8 50 55)" />
      <line x1={78} y1={78} x2={100} y2={100} strokeWidth={12} stroke={C.navy} />
      <circle cx={64} cy={62} r={24} fill={C.skyL} />
      <path d="M52 56a13 13 0 0 1 12-9" fill="none" stroke={C.white} strokeWidth={4} />
      <Sparkle x={98} y={28} r={8} />
    </>
  ),
  copyright: (
    <>
      <rect x={16} y={22} width={76} height={62} rx={6} fill={C.white} />
      <rect x={24} y={30} width={60} height={44} rx={3} fill={C.skyL} />
      <path d="M24 74L44 50L58 64L66 56L84 74Z" fill={C.lime} />
      <circle cx={70} cy={42} r={6} fill={C.sun} />
      <circle cx={88} cy={86} r={20} fill={C.coral} />
      <text x={88} y={95} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.white} stroke="none">©</text>
    </>
  ),
  'help-low': (
    <>
      <path d="M18 36h22a8 8 0 1 1 14 0h14v22a8 8 0 1 0 0 14v18H18Z" fill={C.sun} />
      <path d="M68 36h34v54H68V72a8 8 0 1 0 0-14Z" fill={C.sky} transform="translate(6 -10) rotate(8 85 63)" />
      <circle cx={36} cy={64} r={8} fill={C.coral} />
      <path d="M24 86L36 72L46 80L56 70L66 86" fill={C.lime} />
    </>
  ),
  'help-mid': (
    <>
      <Tile x={14} y={44} ch="가" fill={C.sun} rot={-8} />
      <Tile x={58} y={30} ch="나" fill={C.lime} rot={6} />
      <Tile x={66} y={74} ch="다" fill={C.white} rot={-4} />
    </>
  ),
  'help-high': (
    <>
      <rect x={16} y={20} width={70} height={84} rx={6} fill={C.white} />
      <path d="M26 40h46M26 54h46M26 68h30" fill="none" strokeWidth={2.4} stroke={C.sky} />
      <g transform="rotate(-40 72 70)">
        <rect x={46} y={62} width={50} height={16} rx={2} fill={C.sun} />
        <path d="M96 62L112 70L96 78Z" fill={C.cream} />
        <path d="M106 67L112 70L106 73Z" fill={C.ink} />
        <rect x={38} y={62} width={8} height={16} rx={2} fill={C.coral} />
      </g>
    </>
  ),
  defend: (
    <>
      <path d="M60 16L96 28V58Q96 88 60 104Q24 88 24 58V28Z" fill={C.sky} />
      <path d="M60 26L86 35V58Q86 80 60 93Z" fill={C.navy} />
      <polygon points={star(60, 58, 16)} fill={C.sun} />
    </>
  ),
  shine: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1={60} y1={22} x2={60} y2={10} transform={`rotate(${a} 60 60)`} strokeWidth={4} stroke={C.coral} />
      ))}
      <circle cx={60} cy={60} r={28} fill={C.sun} />
      <polygon points={star(60, 60, 14)} fill={C.white} />
    </>
  ),
  sport: (
    <>
      <path d="M38 14h18l12 40H50Z" fill={C.coral} />
      <path d="M82 14H64L52 54h18Z" fill={C.sky} />
      <circle cx={60} cy={76} r={26} fill={C.sun} />
      <polygon points={star(60, 76, 13)} fill={C.white} />
    </>
  ),
  art: (
    <>
      <path d="M58 20C28 20 14 44 18 66C22 88 44 100 60 96C72 93 66 82 74 78C84 73 100 82 104 64C108 40 88 20 58 20Z" fill={C.cream} />
      <circle cx={42} cy={44} r={8} fill={C.coral} />
      <circle cx={64} cy={36} r={8} fill={C.sun} />
      <circle cx={86} cy={50} r={8} fill={C.sky} />
      <circle cx={36} cy={70} r={8} fill={C.lime} />
      <ellipse cx={56} cy={78} rx={8} ry={6} fill={C.white} />
    </>
  ),
  music: (
    <>
      <path d="M44 34L92 22V78" fill="none" strokeWidth={6} stroke={C.navy} />
      <path d="M44 34V90" fill="none" strokeWidth={6} stroke={C.navy} />
      <ellipse cx={34} cy={90} rx={14} ry={10} fill={C.navy} />
      <ellipse cx={82} cy={78} rx={14} ry={10} fill={C.navy} />
      <path d="M44 34L92 22" fill="none" strokeWidth={10} stroke={C.navy} />
      <Sparkle x={100} y={96} r={8} fill={C.coral} />
      <Sparkle x={20} y={30} r={7} />
    </>
  ),
  writing: (
    <>
      <rect x={24} y={24} width={72} height={76} fill={C.white} />
      <rect x={16} y={18} width={88} height={10} rx={5} fill={C.coral} />
      <rect x={16} y={96} width={88} height={10} rx={5} fill={C.coral} />
      <path d="M74 38v44M58 38v34M42 38v24" fill="none" strokeWidth={6} stroke={C.ink} />
    </>
  ),
  invent: (
    <>
      <path d="M60 18a28 28 0 0 0-16 51v11h32V69a28 28 0 0 0-16-51Z" fill={C.sun} />
      <rect x={46} y={82} width={28} height={8} rx={3} fill={C.sky} />
      <rect x={50} y={92} width={20} height={8} rx={3} fill={C.sky} />
      <path d="M54 64l6-14 6 14" fill="none" strokeWidth={3} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line key={a} x1={60} y1={10} x2={60} y2={2} transform={`rotate(${a} 60 46)`} strokeWidth={4} stroke={C.coral} />
      ))}
    </>
  ),
  gangneung: (
    <>
      <circle cx={78} cy={44} r={18} fill={C.sun} />
      <path d="M40 62L52 28L64 62Z" fill={C.lime} />
      <line x1={52} y1={62} x2={52} y2={70} />
      <path d="M12 74Q26 64 40 74T68 74T96 74T112 74V106H12Z" fill={C.sky} />
      <path d="M12 90Q26 80 40 90T68 90T96 90T112 90" fill="none" stroke={C.white} strokeWidth={4} />
    </>
  ),
  'turtle-ship': (
    <>
      <path d="M10 94Q26 86 42 94T74 94T106 94T118 94V110H10Z" fill={C.sky} />
      <path d="M18 70H100L90 90H28Z" fill={C.coral} />
      <path d="M24 70Q58 30 96 70Z" fill={C.lime} />
      {[36, 48, 60, 72, 84].map((x) => (
        <path key={x} d={`M${x - 4} ${x === 60 ? 52 : x === 48 || x === 72 ? 55 : 61}l4-8 4 8`} fill={C.white} strokeWidth={2.4} />
      ))}
      <path d="M100 70Q112 62 110 50Q102 52 96 62Z" fill={C.sun} />
      <circle cx={106} cy={56} r={2} fill={C.ink} stroke="none" />
      <path d="M40 90l-6 10M58 90l-4 10M76 90l-2 10" fill="none" strokeWidth={3} />
    </>
  ),
  hangul: (
    <>
      <rect x={14} y={30} width={92} height={66} rx={6} fill={C.cream} />
      <Tile x={22} y={42} ch="ㄱ" fill={C.sun} rot={-6} />
      <Tile x={62} y={40} ch="ㅎ" fill={C.lime} rot={5} />
      <path d="M40 24l20-12 20 12" fill="none" stroke={C.coral} strokeWidth={5} />
      <Sparkle x={100} y={20} r={8} />
    </>
  ),
  flag: (
    <>
      <line x1={18} y1={14} x2={18} y2={110} strokeWidth={5} />
      <rect x={18} y={20} width={88} height={60} rx={2} fill={C.white} />
      <path d="M50 50a12 12 0 0 1 24 0a6 6 0 0 1-12 0a6 6 0 0 0-12 0Z" fill="#cd2e3a" strokeWidth={0} />
      <path d="M74 50a12 12 0 0 1-24 0a6 6 0 0 1 12 0a6 6 0 0 0 12 0Z" fill="#0047a0" strokeWidth={0} />
      <circle cx={62} cy={50} r={12} fill="none" strokeWidth={2} />
      <path d="M28 30l8 8M30 28l8 8M32 26l8 8M86 62l8 8M88 60l8 8M90 58l8 8M86 38l8-8M88 40l8-8M28 70l8-8M32 74l8-8" fill="none" strokeWidth={2.6} />
    </>
  ),
  book: (
    <>
      <path d="M26 20h62a6 6 0 0 1 6 6v74H32a6 6 0 0 1-6-6Z" fill={C.navy} />
      <path d="M26 94a6 6 0 0 0 6 6h62v-12H32a6 6 0 0 0-6 6" fill={C.white} />
      <rect x={42} y={34} width={38} height={26} rx={3} fill={C.cream} />
      <path d="M50 44h22M50 52h14" fill="none" strokeWidth={2.4} />
      <g transform="rotate(30 92 60)">
        <rect x={88} y={20} width={8} height={50} rx={3} fill={C.coral} />
        <path d="M86 70h12l-6 16Z" fill={C.ink} />
      </g>
    </>
  ),
  // 풀과 꽃, 나비와 벌레
  insects: (
    <>
      <path d="M12 106H108" fill="none" strokeWidth={4} stroke={C.lime} />
      <path d="M40 106Q36 74 44 50M40 88Q22 84 18 68Q36 68 40 88M41 78Q58 76 62 60Q46 60 41 78" fill={C.lime} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={44} cy={28} rx={8} ry={12} fill={C.coral} transform={`rotate(${a} 44 40)`} />
      ))}
      <circle cx={44} cy={40} r={6} fill={C.sun} />
      <path d="M88 40Q70 14 66 34Q66 48 88 46Q110 48 110 34Q106 14 88 40Z" fill={C.sky} />
      <path d="M88 46Q74 50 78 62Q86 62 88 48Q90 62 98 62Q102 50 88 46Z" fill={C.sun} />
      <path d="M88 34V58M88 34l-6-10M88 34l6-10" fill="none" strokeWidth={4} />
      <ellipse cx={84} cy={94} rx={16} ry={11} fill={C.coral} />
      <path d="M84 83V105M68 92Q58 90 60 98Q64 102 70 100" fill={C.ink} />
      <path d="M76 91h.1M92 91h.1M77 99h.1M91 99h.1" strokeWidth={5} />
    </>
  ),
  // 책과 검은 대나무(오죽)
  'bamboo-book': (
    <>
      <path d="M92 8V96M106 24V96" strokeWidth={8} stroke={C.navy} />
      <path d="M86 34h12M86 62h12M100 48h12M100 74h12" strokeWidth={3} stroke={C.cream} />
      <path d="M92 24Q72 26 66 12Q86 8 92 24M92 46Q74 52 64 40Q82 32 92 46" fill={C.lime} />
      <rect x={14} y={82} width={76} height={18} rx={4} fill={C.coral} />
      <rect x={20} y={64} width={66} height={18} rx={4} fill={C.sky} />
      <path d="M50 58Q34 46 14 52V24Q34 18 50 30Q58 24 68 22V50Q58 50 50 58Z" fill={C.white} />
      <path d="M50 30V58M22 33q10-3 20 3M22 42q10-3 20 3" fill="none" strokeWidth={2.4} />
      <path d="M78 86v10" stroke={C.cream} />
    </>
  ),
  // 이야기책과 초립
  'story-book': (
    <>
      <path d="M60 104Q36 88 10 94V48Q36 42 60 58Q84 42 110 48V94Q84 88 60 104Z" fill={C.white} />
      <path d="M60 58V104M20 60q16-3 30 5M20 72q16-3 30 5M70 65q14-8 30-5M70 77q14-8 30-5" fill="none" strokeWidth={2.6} />
      <path d="M44 36Q44 12 60 12Q76 12 76 36Z" fill={C.sun} />
      <ellipse cx={60} cy={37} rx={34} ry={8} fill={C.sun} />
      <path d="M44 31Q60 38 76 31" fill="none" stroke={C.coral} strokeWidth={5} />
      <Sparkle x={18} y={26} r={8} fill={C.coral} />
      <Sparkle x={102} y={22} r={8} fill={C.sky} />
    </>
  ),
  // 붓과 시를 쓴 종이, 꽃
  poem: (
    <>
      <path d="M16 22H78V98Q66 106 54 98T30 98T16 98Z" fill={C.cream} />
      <path d="M64 34V80M50 34V70M36 34V76" fill="none" strokeWidth={4} strokeDasharray="7 7" />
      <g transform="rotate(28 92 56)">
        <rect x={88} y={8} width={9} height={58} rx={4} fill={C.coral} />
        <path d="M86 66h13Q100 82 92 92Q84 82 86 66Z" fill={C.ink} />
      </g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={96} cy={90} r={6.5} fill="#f9c9c0" transform={`rotate(${a} 96 99)`} />
      ))}
      <circle cx={96} cy={99} r={4} fill={C.sun} />
    </>
  ),
  ball: (
    <>
      <path d="M10 104H110" fill="none" strokeWidth={3} stroke={C.lime} />
      <path d="M8 44h14M4 60h18M10 76h12" fill="none" strokeWidth={4} stroke={C.sky} />
      <circle cx={66} cy={60} r={36} fill={C.white} />
      <polygon points="66,46 79,55 74,70 58,70 53,55" fill={C.ink} />
      <path d="M66 46V26M79 55l18-6M74 70l10 16M58 70l-10 16M53 55l-18-6" fill="none" strokeWidth={2.6} />
    </>
  ),
  skate: (
    <>
      <path d="M30 20h26v34q30 4 40 20v10H30Z" fill={C.white} />
      <path d="M30 70h66" fill="none" stroke={C.sky} strokeWidth={6} />
      <path d="M40 28h10M40 38h10M40 48h10" fill="none" strokeWidth={2.4} />
      <path d="M34 84v10M88 84v10" fill="none" strokeWidth={3} />
      <path d="M22 96h82q8 0 8-8" fill="none" strokeWidth={5} stroke={C.navy} />
      <Sparkle x={102} y={26} r={9} />
      <Sparkle x={86} y={40} r={5} fill={C.sky} />
    </>
  ),
  who: (
    <>
      <circle cx={60} cy={44} r={20} fill={C.sun} />
      <path d="M24 100a36 32 0 0 1 72 0Z" fill={C.sky} />
    </>
  ),
  whenWhere: (
    <>
      <rect x={14} y={28} width={62} height={62} rx={8} fill={C.white} />
      <rect x={14} y={28} width={62} height={16} rx={8} fill={C.coral} />
      <path d="M30 22v12M60 22v12" fill="none" strokeWidth={4} />
      <path d="M26 58h8M42 58h8M58 58h8M26 74h8M42 74h8" fill="none" strokeWidth={4} stroke={C.sky} />
      <path d="M88 104S68 82 68 66a20 20 0 0 1 40 0c0 16-20 38-20 38Z" fill={C.lime} />
      <circle cx={88} cy={66} r={7} fill={C.white} />
    </>
  ),
  job: (
    <>
      <rect x={46} y={26} width={28} height={18} rx={5} fill="none" strokeWidth={5} />
      <rect x={18} y={40} width={84} height={58} rx={10} fill={C.sky} />
      <path d="M18 62h84" fill="none" />
      <rect x={52} y={56} width={16} height={14} rx={3} fill={C.sun} />
    </>
  ),
  deed: (
    <>
      <polygon points={star(60, 60, 42)} fill={C.sun} />
      <Sparkle x={104} y={24} r={8} fill={C.coral} />
      <Sparkle x={16} y={96} r={7} fill={C.sky} />
    </>
  ),
  great: (
    <>
      <path d="M60 100S16 74 16 44a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 30-44 56-44 56Z" fill={C.coral} />
      <path d="M34 42a10 10 0 0 1 10-10" fill="none" stroke={C.white} strokeWidth={5} />
      <Sparkle x={100} y={92} r={9} />
    </>
  ),
  quiz: (
    <>
      <rect x={20} y={18} width={80} height={84} rx={14} fill={C.sky} />
      <text x={60} y={84} textAnchor="middle" fontSize={64} fontWeight={800} fill={C.white} stroke="none">?</text>
      <Sparkle x={100} y={20} r={9} />
    </>
  ),
  sheet: (
    <>
      <rect x={18} y={16} width={84} height={90} rx={6} fill={C.white} />
      <rect x={28} y={28} width={28} height={32} rx={3} fill={C.skyL} />
      <path d="M64 32h28M64 44h20M28 72h64M28 86h44" fill="none" strokeWidth={3} />
      <rect x={66} y={80} width={26} height={14} rx={3} fill={C.sun} />
    </>
  ),
  camera: (
    <>
      <rect x={14} y={38} width={92} height={60} rx={10} fill={C.navy} />
      <rect x={42} y={26} width={36} height={14} rx={4} fill={C.navy} />
      <circle cx={60} cy={68} r={20} fill={C.white} />
      <circle cx={60} cy={68} r={11} fill={C.sky} />
      <circle cx={92} cy={50} r={4} fill={C.sun} />
    </>
  ),
  trophy: (
    <>
      <path d="M36 18h48v26a24 24 0 0 1-48 0Z" fill={C.sun} />
      <path d="M36 26H22q0 22 18 24M84 26h14q0 22-18 24" fill="none" strokeWidth={5} />
      <rect x={54} y={66} width={12} height={16} fill={C.sun} />
      <rect x={38} y={82} width={44} height={16} rx={4} fill={C.navy} />
      <polygon points={star(60, 38, 10)} fill={C.white} />
    </>
  ),
  link: (
    <>
      <rect x={14} y={40} width={50} height={36} rx={18} fill="none" strokeWidth={10} stroke={C.sky} />
      <rect x={56} y={44} width={50} height={36} rx={18} fill="none" strokeWidth={10} stroke={C.navy} />
    </>
  ),
  check: (
    <>
      <rect x={16} y={18} width={88} height={88} rx={14} fill={C.lime} />
      <path d="M36 62l16 16 32-36" fill="none" strokeWidth={10} stroke={C.white} />
    </>
  ),
}

export function Art({ name, size = 120, className }: { name: ArtName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `art ${className}` : 'art'}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden
      stroke={C.ink}
      strokeWidth={3}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {ART[name]}
    </svg>
  )
}

/** 인물마다 그림 (정해 둔 인물은 그 사람 물건, 나머지는 무리 그림) */
const PERSON_ART: Record<string, ArtName> = {
  'yi-sun-sin': 'turtle-ship',
  sejong: 'hangul',
  'yu-gwan-sun': 'flag',
  'kim-gu': 'book',
  'son-heung-min': 'ball',
  'kim-yu-na': 'skate',
  'shin-saimdang': 'insects',
  'yi-i': 'bamboo-book',
  'heo-gyun': 'story-book',
  'heo-nanseolheon': 'poem',
}
const GROUP_ART: Record<string, ArtName> = {
  shine: 'shine',
  gangneung: 'gangneung',
  athlete: 'sport',
  artist: 'art',
}
export function personArt(p: Pick<Person, 'id' | 'groups'>): ArtName {
  return PERSON_ART[p.id] ?? GROUP_ART[p.groups[0]] ?? 'shine'
}

/** 그림 바탕색 (카드마다 돌아가며) */
export const TINTS = ['lime', 'sky', 'sun', 'coral'] as const
export type Tint = (typeof TINTS)[number]
const GROUP_TINT: Record<string, Tint> = {
  shine: 'sun', gangneung: 'sky', athlete: 'coral', artist: 'lime',
}
export const personTint = (p: Pick<Person, 'groups'>): Tint => GROUP_TINT[p.groups[0]] ?? 'lime'

/** 그림 + 바탕 판 */
export function ArtTile({ name, tint = 'lime', size = 120, className }: { name: ArtName; tint?: Tint; size?: number; className?: string }) {
  return (
    <span className={`art-tile tint-${tint}${className ? ' ' + className : ''}`} aria-hidden>
      <Art name={name} size={size} />
    </span>
  )
}
