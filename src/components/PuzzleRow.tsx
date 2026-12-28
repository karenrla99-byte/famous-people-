import type { Ref } from 'react'
import { smallPicture } from '../data/pictures'

const W = 60
const FILL = ['#FFCE4A', '#53A2C7', '#CFD661', '#F28C6B', '#cde7f2']

/** 옆 조각과 맞물리는 모양: 왼쪽은 홈(첫 조각은 곧은 면), 오른쪽은 볼록(끝 조각은 곧은 면) */
function shape(first: boolean, last: boolean): string {
  const right = last ? `V${W}` : `V22a9 9 0 1 1 0 16V${W}`
  const left = first ? 'V0' : 'V38a9 9 0 1 0 0-16V0'
  return `M0 0H${W}${right}H0${left}Z`
}

export function PuzzlePiece({ i, total, emoji }: { i: number; total: number; emoji?: string }) {
  const src = emoji ? smallPicture(emoji) : undefined
  return (
    <>
      <path d={shape(i === 0, i === total - 1)} fill={emoji ? FILL[i % FILL.length] : undefined} />
      {src ? (
        <image href={src} x={i === 0 ? 11 : 15} y={11} width={38} height={38} />
      ) : (
        emoji && <text x={34} y={41} fontSize={30} textAnchor="middle" stroke="none">{emoji}</text>
      )}
    </>
  )
}

interface Props {
  /** 문제마다 얻는 조각 그림 */
  emojis: string[]
  /** 지금까지 모은 조각 수 */
  got: number
  /** 지금 푸는 문제 */
  now: number
  nowRef: Ref<SVGGElement>
}

/** 문제를 맞힐 때마다 조각이 날아와 이어진다. 이어진 조각 = 푼 문제, 깜빡이는 자리 = 지금 문제 */
export function PuzzleRow({ emojis, got, now, nowRef }: Props) {
  const n = emojis.length
  return (
    <svg
      className={got === n ? 'puzzle-row whole' : 'puzzle-row'}
      viewBox={`-4 -4 ${n * W + 24} ${W + 8}`}
      style={{ aspectRatio: `${n * W + 24} / ${W + 8}` }}
      role="img"
      aria-label={`퍼즐 조각 ${n}개 중에 ${got}개를 모았어요`}
    >
      {emojis.map((e, i) => (
        // 뒤 조각의 홈 위에 앞 조각의 볼록한 부분이 보이도록 자리만 옮긴다
        <g key={i} transform={`translate(${i * W} 0)`}>
          <g
            ref={i === now ? nowRef : undefined}
            className={i < got ? (i === got - 1 && i === now ? 'pz got just' : 'pz got') : i === now ? 'pz now' : 'pz'}
          >
            <PuzzlePiece i={i} total={n} emoji={i < got ? e : undefined} />
          </g>
        </g>
      ))}
    </svg>
  )
}
