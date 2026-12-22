import { useEffect, useRef, useState } from 'react'
import { ScreenTitle } from '../../components/common'
import { Scaled, SheetBack, SheetFront } from '../../components/sheet/SheetView'
import { STICKERS, stickerById } from '../../components/sheet/stickers'
import {
  COLORS,
  sheetHasBack,
  STICKER_SLOTS,
  type BorderId,
  type ColorId,
  type SheetDecor,
  type SheetRender,
  type StickerSlot,
  type TemplateId,
} from '../../lib/sheets'
import { useSettings } from '../../lib/settings'

const TEMPLATES: { id: TemplateId; emoji: string; name: string }[] = [
  { id: 'news', emoji: '', name: '신문' },
  { id: 'magazine', emoji: '', name: '잡지' },
  { id: 'card', emoji: '', name: '명함' },
]

const BORDERS: { id: BorderId; name: string; icon: string }[] = [
  { id: 'line', name: '선', icon: '' },
  { id: 'dashed', name: '점선', icon: '┄' },
  { id: 'stars', name: '별', icon: '' },
  { id: 'laurel', name: '월계관', icon: '' },
]

/** 스티커는 이 순서대로 빈 자리에 붙는다 */
const FILL_ORDER: StickerSlot[] = ['tr', 'tl', 'br', 'bl', 'mr', 'ml']

interface Props {
  render: SheetRender
  decor: SheetDecor
  onChange: (d: SheetDecor) => void
  onDone: () => void
}

export function DecorateStep({ render, decor, onChange, onDone }: Props) {
  const { say } = useSettings()
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [message, setMessage] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const [previewW, setPreviewW] = useState(640)
  const hasBack = sheetHasBack(render)
  const data: SheetRender = { ...render, decor }

  useEffect(() => {
    const measure = () => {
      const w = wrapRef.current?.clientWidth ?? 1000
      const byWidth = w > 1000 ? w - 400 : w
      const byHeight = ((window.innerHeight - 320) * 1122) / 793
      setPreviewW(Math.floor(Math.max(300, Math.min(byWidth, byHeight, 760))))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const set = (patch: Partial<SheetDecor>) => onChange({ ...decor, ...patch })

  const addSticker = (id: string) => {
    const free = FILL_ORDER.find((s) => !decor.stickers[s])
    const st = stickerById(id)
    if (!free) {
      const msg = '스티커 자리가 꽉 찼어요. 붙인 스티커를 누르면 떼어져요.'
      setMessage(msg)
      say(msg)
      return
    }
    set({ stickers: { ...decor.stickers, [free]: id } })
    setMessage('')
    say(`${st?.name} 스티커를 붙였어요.`)
  }

  const removeSticker = (slot: StickerSlot) => {
    const next = { ...decor.stickers }
    delete next[slot]
    set({ stickers: next })
    say('스티커를 뗐어요.')
  }

  const scale = previewW / 1122
  // 미리보기 위 스티커 자리 (떼기 버튼)
  const slotPos: Record<StickerSlot, React.CSSProperties> = {
    tl: { left: 6, top: 6 },
    tr: { right: 6, top: 6 },
    ml: { left: 2, top: 793 / 2 - 28 },
    mr: { right: 2, top: 793 / 2 - 28 },
    bl: { left: 6, bottom: 6 },
    br: { right: 6, bottom: 6 },
  }

  return (
    <>
      <ScreenTitle speech="소개서를 꾸며요. 틀과 색, 테두리, 스티커를 골라요.">소개서를 꾸며요</ScreenTitle>

      <div className="deco-wrap" ref={wrapRef}>
        <div className="deco-preview">
          {hasBack && (
            <div className="seg side-seg">
              <button type="button" className={side === 'front' ? 'on' : ''} onClick={() => setSide('front')}>
                앞장
              </button>
              <button type="button" className={side === 'back' ? 'on' : ''} onClick={() => setSide('back')}>
                뒷장
              </button>
            </div>
          )}
          <div className="deco-stage" style={{ width: previewW }}>
            <Scaled width={previewW}>{side === 'front' ? <SheetFront data={data} /> : <SheetBack data={data} />}</Scaled>
            {STICKER_SLOTS.filter((s) => decor.stickers[s]).map((s) => {
              const pos = slotPos[s]
              const px = (v: number | undefined) => (v === undefined ? undefined : v * scale)
              return (
                <button
                  key={s}
                  type="button"
                  className="deco-remove"
                  aria-label="스티커 떼기"
                  title="눌러서 떼기"
                  onClick={() => removeSticker(s)}
                  style={{
                    left: px(pos.left as number),
                    right: px(pos.right as number),
                    top: px(pos.top as number),
                    bottom: px(pos.bottom as number),
                    width: Math.max(48, 56 * scale),
                    height: Math.max(48, 56 * scale),
                  }}
                >
                  
                </button>
              )
            })}
          </div>
        </div>

        <div className="deco-panel">
          <div className="deco-group">
            <div className="deco-label">틀</div>
            <div className="deco-row">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={decor.template === t.id ? 'deco-btn on' : 'deco-btn'}
                  onClick={() => {
                    set({ template: t.id })
                    say(`${t.name} 틀`)
                  }}
                  aria-pressed={decor.template === t.id}
                >
                  <span aria-hidden>{t.emoji}</span>
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="deco-group">
            <div className="deco-label">색</div>
            <div className="deco-row">
              {(Object.keys(COLORS) as ColorId[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={decor.color === c ? 'swatch on' : 'swatch'}
                  style={{ background: COLORS[c].main }}
                  aria-label={COLORS[c].name}
                  aria-pressed={decor.color === c}
                  onClick={() => {
                    set({ color: c })
                    say(COLORS[c].name)
                  }}
                />
              ))}
            </div>
          </div>

          <div className="deco-group">
            <div className="deco-label">테두리</div>
            <div className="deco-row">
              {BORDERS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={decor.border === b.id ? 'deco-btn small on' : 'deco-btn small'}
                  aria-pressed={decor.border === b.id}
                  onClick={() => {
                    set({ border: b.id })
                    say(`${b.name} 테두리`)
                  }}
                >
                  <span aria-hidden>{b.icon}</span>
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          <div className="deco-group">
            <div className="deco-label">스티커 (누르면 붙어요)</div>
            <div className="sticker-grid">
              {STICKERS.map((st) => (
                <button key={st.id} type="button" className="sticker-btn" onClick={() => addSticker(st.id)} aria-label={`${st.name} 스티커`} title={st.name}>
                  {st.svg}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={decor.groupDeco ? 'deco-btn wide on' : 'deco-btn wide'}
            aria-pressed={decor.groupDeco}
            onClick={() => set({ groupDeco: !decor.groupDeco })}
          >
            {decor.groupDeco ? '' : ''} 분야 장식
          </button>
        </div>
      </div>

      {message && (
        <div className="hint-box" role="status">
          <span aria-hidden></span> {message}
        </div>
      )}

      <button type="button" className="next-btn" onClick={onDone}>
        다 꾸몄어요
      </button>
    </>
  )
}
