import type { ReactNode } from 'react'
import { choicePicture, smallPicture } from '../data/pictures'
import { Art, type ArtName } from './Art'

/** 보기에 붙이는 그림. 작은 그림(이모지로 찾기), 직접 그린 Art, 아래 EXTRA 중 하나 */
const K = { ink: '#26365f', navy: '#324E90', sky: '#53A2C7', skyL: '#cde7f2', lime: '#CFD661', cream: '#FBFDD8', sun: '#FFCE4A', coral: '#F28C6B', white: '#fff', skin: '#fde3cf' }

const Letter = ({ x, y, ch, fill, rot }: { x: number; y: number; ch: string; fill: string; rot: number }) => (
  <g transform={`rotate(${rot} ${x + 21} ${y + 21})`}>
    <rect x={x} y={y} width={42} height={42} rx={9} fill={fill} />
    <text x={x + 21} y={y + 31} textAnchor="middle" fontSize={29} fontWeight={800} fill={K.ink} stroke="none">{ch}</text>
  </g>
)
const Waves = ({ y }: { y: number }) => <path d={`M8 ${y}q9-9 17 0t17 0 17 0 17 0 17 0 17 0V108H8Z`} fill={K.sky} />

/** 임시 그림: 그림-에셋/5-보기그림 에 그림이 들어오면 그 그림이 나온다 */
const EXTRA = {
  // 바다 위 큰 다리
  busan: (
    <>
      <circle cx={94} cy={24} r={9} fill={K.sun} />
      <path d="M38 24V92M82 24V92" strokeWidth={7} stroke={K.navy} />
      <path d="M8 62Q24 56 38 26Q60 74 82 26Q96 56 112 62" fill="none" />
      <path d="M50 46V66M60 50V66M70 46V66M26 50V66M94 50V66" strokeWidth={2.4} />
      <rect x={6} y={65} width={108} height={8} rx={3} fill={K.coral} />
      <Waves y={90} />
    </>
  ),
  // 한라산과 귤
  jeju: (
    <>
      <path d="M6 78Q34 66 46 34Q60 42 74 34Q86 66 114 78V92H6Z" fill={K.lime} />
      <path d="M46 34Q60 42 74 34L78 45Q60 54 42 45Z" fill={K.white} />
      <Waves y={88} />
      <circle cx={82} cy={82} r={22} fill="#ffa94d" />
      <path d="M82 60Q84 48 98 48Q96 60 82 60Z" fill={K.lime} />
      <path d="M74 78h.1M84 88h.1M90 76h.1" strokeWidth={4} />
    </>
  ),
  // 무등산 (세로로 선 바위)
  gwangju: (
    <>
      <circle cx={24} cy={26} r={10} fill={K.sun} />
      <path d="M6 104Q30 60 42 58H80Q92 62 114 104Z" fill={K.lime} />
      <path d="M40 72V42l9-6 9 6 9-10 9 8 6 6V72Z" fill={K.skyL} />
      <path d="M49 38V72M58 42V72M67 34V72M76 42V72" />
      <path d="M24 92q8-8 16 0M76 94q8-8 16 0" fill="none" />
    </>
  ),
  // 천안 호두
  cheonan: (
    <>
      <path d="M60 22Q70 6 92 12Q84 30 60 26Z" fill={K.lime} />
      <ellipse cx={60} cy={66} rx={42} ry={40} fill="#e0a56b" />
      <path d="M60 26V106" />
      <path d="M48 38Q30 44 40 56Q24 64 38 76Q36 90 50 94M72 38Q90 44 80 56Q96 64 82 76Q84 90 70 94" fill="none" />
    </>
  ),
  // 바닷가 마을
  haeju: (
    <>
      <circle cx={92} cy={24} r={10} fill={K.sun} />
      <path d="M6 82Q26 42 52 62Q74 38 114 82Z" fill={K.lime} />
      <rect x={30} y={58} width={38} height={24} fill={K.cream} />
      <path d="M22 60Q49 34 76 60Z" fill={K.sun} />
      <rect x={43} y={66} width={12} height={16} fill={K.coral} />
      <Waves y={86} />
      <path d="M78 84h28l-6 12H84Z" fill={K.coral} />
      <path d="M91 84V62L104 80H91" fill={K.white} />
    </>
  ),
  plane: (
    <>
      <path d="M10 96q10-12 22-4 12-10 24 4Z" fill={K.white} />
      <path d="M56 58L36 20H50L82 52Z" fill={K.sky} />
      <path d="M14 38H26L38 54H92Q110 56 110 65Q108 74 92 74H40Q24 72 14 38Z" fill={K.white} />
      <path d="M58 66L38 98H54L84 68Z" fill={K.sky} />
      <path d="M94 56Q100 64 108 63" fill={K.skyL} />
      <path d="M52 62h.1M64 62h.1M76 62h.1" strokeWidth={6} />
    </>
  ),
  car: (
    <>
      <path d="M26 56L38 32H76L92 56Z" fill={K.skyL} />
      <path d="M58 32V56" />
      <path d="M10 82V64Q10 56 20 56H98Q110 58 110 70V82Z" fill={K.coral} />
      <circle cx={34} cy={84} r={13} fill={K.navy} />
      <circle cx={86} cy={84} r={13} fill={K.navy} />
      <circle cx={34} cy={84} r={5} fill={K.white} />
      <circle cx={86} cy={84} r={5} fill={K.white} />
      <path d="M100 66h8" stroke={K.sun} strokeWidth={5} />
    </>
  ),
  abc: (
    <>
      <Letter x={8} y={50} ch="A" fill={K.sun} rot={-7} />
      <Letter x={39} y={14} ch="B" fill={K.lime} rot={4} />
      <Letter x={70} y={52} ch="C" fill={K.skyL} rot={7} />
    </>
  ),
  numbers: (
    <>
      <Letter x={8} y={50} ch="1" fill={K.coral} rot={-7} />
      <Letter x={39} y={14} ch="2" fill={K.sun} rot={4} />
      <Letter x={70} y={52} ch="3" fill={K.lime} rot={7} />
    </>
  ),
  swim: (
    <>
      <circle cx={84} cy={48} r={14} fill={K.skin} />
      <path d="M70 46A14 14 0 0 1 98 44Z" fill={K.coral} />
      <path d="M24 76L44 44Q48 36 56 42L72 68" fill="none" stroke={K.ink} strokeWidth={15} />
      <path d="M24 76L44 44Q48 36 56 42L72 68" fill="none" stroke={K.skin} strokeWidth={9} />
      <Waves y={74} />
      <path d="M16 92q9-8 17 0t17 0M66 94q9-8 17 0t17 0" fill="none" stroke={K.white} />
    </>
  ),
  hello: (
    <>
      <path d="M40 104V84L24 62Q20 54 28 53L42 64V26Q46 18 52 26V50V18Q58 10 64 18V50V24Q70 16 76 24V54L78 36Q84 28 89 37V74Q88 90 78 96V104Z" fill={K.skin} />
      <rect x={36} y={96} width={46} height={16} rx={4} fill={K.sky} />
      <path d="M100 26Q108 34 106 46M14 34Q10 44 14 52" fill="none" stroke={K.coral} strokeWidth={5} />
    </>
  ),
  together: (
    <>
      <path d="M8 104Q10 68 34 68Q58 68 60 104Z" fill={K.sky} />
      <path d="M60 104Q62 68 86 68Q110 68 112 104Z" fill={K.coral} />
      <circle cx={34} cy={48} r={18} fill={K.skin} />
      <circle cx={86} cy={48} r={18} fill={K.skin} />
      <path d="M16 46Q18 26 36 28Q54 30 52 46Q36 44 30 38Q26 46 16 46ZM68 46Q66 26 84 28Q104 28 104 46Q92 46 88 38Q80 46 68 46Z" fill={K.navy} />
      <path d="M27 54q7 7 14 0M79 54q7 7 14 0" fill="none" />
      <path d="M60 24C52 14 42 22 60 34C78 22 68 14 60 24Z" fill={K.coral} />
    </>
  ),
} satisfies Record<string, ReactNode>

type Found = { e: string } | { art: ArtName } | { extra: keyof typeof EXTRA }

/** 낱말 → 그림 (위에 있는 것이 먼저) */
const RULES: [RegExp, Found][] = [
  [/부산/, { extra: 'busan' }],
  [/제주/, { extra: 'jeju' }],
  [/광주/, { extra: 'gwangju' }],
  [/천안/, { extra: 'cheonan' }],
  [/해주/, { extra: 'haeju' }],
  [/강릉/, { e: '🌊' }],
  [/춘천/, { e: '🏞️' }],
  [/부천/, { e: '🏙️' }],
  [/한성|한양|서울/, { e: '🏯' }],
  [/풀과 벌레/, { art: 'insects' }],
  [/격몽요결/, { e: '📜' }],
  [/난설헌집/, { e: '📚' }],
  [/자세히/, { art: 'insects' }],
  [/가족|누나를/, { e: '❤️' }],
  [/^시를|시인|^글을|좋은 책/, { e: '✍️' }],
  [/학자/, { e: '📖' }],
  [/백범일지|^책$/, { e: '📖' }],
  [/홍길동전|소설/, { e: '📚' }],
  [/훈민정음/, { e: '📜' }],
  [/한글/, { art: 'hangul' }],
  [/영어/, { extra: 'abc' }],
  [/숫자/, { extra: 'numbers' }],
  [/만세/, { e: '📣' }],
  [/안녕/, { extra: 'hello' }],
  [/친구|동료|함께|힘을 모/, { extra: 'together' }],
  [/넘어져|달려|달리기/, { e: '🏃' }],
  [/꿈을 이/, { e: '🥇' }],
  [/꿈/, { e: '⭐' }],
  [/거북선|배를 만/, { e: '🐢' }],
  [/비행기/, { extra: 'plane' }],
  [/자동차/, { extra: 'car' }],
  [/용감|용기/, { e: '💪' }],
  [/포기|열심히 (연습|썼)/, { e: '🔥' }],
  [/공부/, { e: '📖' }],
  [/새로운|발명/, { e: '💡' }],
  [/백성|사랑|아꼈/, { e: '❤️' }],
  [/웃어/, { e: '🧑' }],
  [/독립운동/, { e: '✊' }],
  [/임금|왕/, { e: '👑' }],
  [/장군/, { e: '🪖' }],
  [/스케이/, { e: '⛸️' }],
  [/수영/, { extra: 'swim' }],
  [/골인|골 넣/, { e: '🥅' }],
  [/축구|공을/, { e: '⚽' }],
  [/메달/, { e: '🥇' }],
  [/노래|가수|성악/, { e: '🎤' }],
  [/피아노|피아니/, { e: '🎹' }],
  [/바이올린/, { e: '🎻' }],
  [/음악/, { e: '🎵' }],
  [/화가|그림/, { e: '🎨' }],
  [/과학/, { e: '🔬' }],
  [/작가|시인|글을/, { e: '✍️' }],
]

const find = (text: string): Found | undefined => RULES.find(([re]) => re.test(text))?.[1]

/** 보기마다 서로 다른 그림이 있을 때만 그림을 붙인다 (몇 개만 있거나 똑같으면 오히려 헷갈린다) */
export function allHavePics(texts: string[]): boolean {
  const keys = texts.map((t) => JSON.stringify(find(t) ?? ''))
  return keys.every((k) => k !== '""') && new Set(keys).size === keys.length
}

export function ChoicePic({ text, className = '' }: { text: string; className?: string }) {
  const f = find(text)
  if (!f) return null
  const cls = `choice-pic ${className}`
  if ('art' in f) return <Art name={f.art} className={cls} />
  if ('extra' in f) {
    const drawn = choicePicture(f.extra)
    if (drawn) return <img className={cls} src={drawn} alt="" draggable={false} />
    return (
      <svg className={cls} viewBox="0 0 120 120" aria-hidden stroke={K.ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        {EXTRA[f.extra]}
      </svg>
    )
  }
  const src = smallPicture(f.e)
  return src ? <img className={cls} src={src} alt="" draggable={false} /> : null
}
