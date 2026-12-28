import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { PAGE_H, PAGE_W } from '../../components/sheet/SheetView'
import { stickerById } from '../../components/sheet/stickers'
import { STICKER_MAX, STICKER_MIN, type PlacedSticker, type SheetSide } from '../../lib/sheets'
import { useSettings } from '../../lib/settings'

interface Props {
  /** 화면에 보이는 소개서 너비 */
  width: number
  side: SheetSide
  stickers: PlacedSticker[]
  picked: string | null
  onPick: (key: string | null) => void
  onLive: (next: PlacedSticker[]) => void
  onCommit: (next: PlacedSticker[]) => void
  children: ReactNode
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
/** 스티커 가운데는 늘 쪽 안에 있다 (밖으로 사라지지 않게) */
const fit = (s: PlacedSticker): PlacedSticker => ({ ...s, x: clamp(s.x, 0, PAGE_W), y: clamp(s.y, 0, PAGE_H), size: clamp(s.size, STICKER_MIN, STICKER_MAX) })

/**
 * 소개서 위의 스티커 옮기기·크기 바꾸기.
 * - 끌기: 스티커를 끌면 옮겨지고, 모서리 손잡이를 끌면 크기가 바뀐다
 * - 끌기 어려울 때: 스티커를 누르고 옮길 자리를 누른다. 크기는 [크게]·[작게] 단추
 */
export function StickerLayer({ width, side, stickers, picked, onPick, onLive, onCommit, children }: Props) {
  const { say } = useSettings()
  const layer = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; kind: 'move' | 'size'; from: PlacedSticker; px: number; py: number; dist: number; next: PlacedSticker[] | null } | null>(null)
  const scale = width / PAGE_W
  const here = stickers.filter((s) => s.side === side)
  const cur = here.find((s) => s.key === picked)

  const swap = (s: PlacedSticker) => stickers.map((x) => (x.key === s.key ? fit(s) : x))

  const at = (e: { clientX: number; clientY: number }) => {
    const r = layer.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
  }

  const bind = (s: PlacedSticker, kind: 'move' | 'size') => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !e.isPrimary) return
      e.stopPropagation()
      e.currentTarget.setPointerCapture(e.pointerId)
      const p = at(e)
      drag.current = { id: e.pointerId, kind, from: s, px: p.x, py: p.y, dist: Math.max(8, Math.hypot(p.x - s.x, p.y - s.y)), next: null }
      onPick(s.key)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current
      if (d?.id !== e.pointerId) return
      const p = at(e)
      if (!d.next && Math.hypot(p.x - d.px, p.y - d.py) * scale < 5) return
      d.next = swap(
        d.kind === 'move'
          ? { ...d.from, x: d.from.x + p.x - d.px, y: d.from.y + p.y - d.py }
          : { ...d.from, size: (d.from.size * Math.hypot(p.x - d.from.x, p.y - d.from.y)) / d.dist },
      )
      onLive(d.next)
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current
      if (d?.id !== e.pointerId) return
      drag.current = null
      if (d.next) onCommit(d.next)
    },
    onPointerCancel: () => {
      const d = drag.current
      drag.current = null
      if (d?.next) onCommit(d.next)
    },
    onClick: (e: { stopPropagation: () => void }) => e.stopPropagation(),
  })

  const resize = (by: number) => cur && onCommit(swap({ ...cur, size: cur.size * by }))
  const remove = () => {
    if (!cur) return
    onCommit(stickers.filter((s) => s.key !== cur.key))
    onPick(null)
    say('스티커를 뗐어요.')
  }

  const onKey = (e: KeyboardEvent, s: PlacedSticker) => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]
    if (step) onCommit(swap({ ...s, x: s.x + step[0], y: s.y + step[1] }))
    else if (e.key === '+' || e.key === '=') onCommit(swap({ ...s, size: s.size * 1.2 }))
    else if (e.key === '-') onCommit(swap({ ...s, size: s.size / 1.2 }))
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      onCommit(stickers.filter((x) => x.key !== s.key))
      onPick(null)
    } else return
    e.preventDefault()
  }

  return (
    <>
      <div className="deco-stage" style={{ width }}>
        {children}
        <div
          ref={layer}
          className={cur ? 'stk-layer armed' : 'stk-layer'}
          onClick={(e) => cur && onCommit(swap({ ...cur, ...at(e) }))}
        >
          {here.map((s) => {
            const px = Math.max(44, s.size * scale)
            return (
              <button
                key={s.key}
                type="button"
                className={s.key === picked ? 'stk on' : 'stk'}
                aria-label={`${stickerById(s.id)?.name ?? ''} 스티커 옮기기`}
                style={{ left: s.x * scale, top: s.y * scale, width: px, height: px }}
                onFocus={() => onPick(s.key)}
                onKeyDown={(e) => onKey(e, s)}
                {...bind(s, 'move')}
              />
            )
          })}
          {cur && (
            <span
              className="stk-grip"
              data-testid="stk-grip"
              aria-hidden
              style={{
                left: cur.x * scale + Math.max(44, cur.size * scale) / 2 + 12,
                top: cur.y * scale + Math.max(44, cur.size * scale) / 2 + 12,
              }}
              {...bind(cur, 'size')}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 11V5h6M19 13v6h-6M5 5l14 14" />
              </svg>
            </span>
          )}
        </div>
      </div>
      {cur ? (
        <div className="stk-bar">
          <button type="button" className="small-btn" onClick={() => resize(1 / 1.25)} disabled={cur.size <= STICKER_MIN}>
            작게
          </button>
          <button type="button" className="small-btn" onClick={() => resize(1.25)} disabled={cur.size >= STICKER_MAX}>
            크게
          </button>
          <button type="button" className="small-btn" onClick={remove}>
            떼기
          </button>
          <button type="button" className="small-btn" onClick={() => onPick(null)}>
            다 놓았어요
          </button>
        </div>
      ) : (
        <p className="stk-help">{here.length ? '스티커를 누르면 옮기거나 크기를 바꿀 수 있어요.' : '스티커를 골라 원하는 곳에 붙여요.'}</p>
      )}
    </>
  )
}
