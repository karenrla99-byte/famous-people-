import { useEffect, useRef, useState } from 'react'
import { ScreenTitle } from '../../components/common'
import { Scaled, SheetBack, SheetFront } from '../../components/sheet/SheetView'
import { StickerLayer } from './StickerLayer'
import { STICKERS, stickerById } from '../../components/sheet/stickers'
import {
  COLORS,
  sheetHasBack,
  placedStickers,
  STICKER_LIMIT,
  type BorderId,
  type ColorId,
  type SheetDecor,
  type SheetRender,
  type PlacedSticker,
  type SheetSide,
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

interface Props {
  render: SheetRender
  decor: SheetDecor
  onChange: (d: SheetDecor) => void
  onDone: () => void
}

export function DecorateStep({ render, decor, onChange, onDone }: Props) {
  const { say } = useSettings()
  const [side, setSide] = useState<SheetSide>('front')
  const [picked, setPicked] = useState<string | null>(null)
  /** 끄는 동안의 모습 (손을 떼면 저장) */
  const [live, setLive] = useState<PlacedSticker[] | null>(null)
  const [message, setMessage] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const [previewW, setPreviewW] = useState(640)
  const hasBack = sheetHasBack(render)
  const stickers = live ?? placedStickers(decor)
  const data: SheetRender = { ...render, decor: { ...decor, stickers } }

  useEffect(() => {
    const measure = () => {
      const w = wrapRef.current?.clientWidth ?? 1000
      const byWidth = w > 1000 ? w - 400 : w
      const byHeight = ((window.innerHeight - 410) * 1122) / 793
      setPreviewW(Math.floor(Math.max(300, Math.min(byWidth, byHeight, 760))))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const set = (patch: Partial<SheetDecor>) => onChange({ ...decor, ...patch })

  const addSticker = (id: string) => {
    if (stickers.length >= STICKER_LIMIT) {
      const msg = `스티커는 ${STICKER_LIMIT}개까지 붙일 수 있어요. 필요 없는 스티커를 떼어요.`
      setMessage(msg)
      say(msg)
      return
    }
    // 가운데 가까이에 조금씩 비켜서 붙는다
    const n = stickers.filter((s) => s.side === side).length % 6
    const key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    set({ stickers: [...stickers, { key, id, side, x: 430 + n * 55, y: 330 + n * 35, size: 130 }] })
    setPicked(key)
    setMessage('')
    say(`${stickerById(id)?.name} 스티커를 붙였어요. 끌어서 옮겨요.`)
  }
  const turnTo = (s: SheetSide) => {
    setSide(s)
    setPicked(null)
  }

  return (
    <>
      <ScreenTitle speech="소개서를 꾸며요. 틀과 색, 테두리, 스티커를 골라요.">소개서를 꾸며요</ScreenTitle>

      <div className="deco-wrap" ref={wrapRef}>
        <div className="deco-preview">
          {hasBack && (
            <div className="seg side-seg">
              <button type="button" className={side === 'front' ? 'on' : ''} onClick={() => turnTo('front')}>
                앞장
              </button>
              <button type="button" className={side === 'back' ? 'on' : ''} onClick={() => turnTo('back')}>
                뒷장
              </button>
            </div>
          )}
          <StickerLayer
            width={previewW}
            side={side}
            stickers={stickers}
            picked={picked}
            onPick={setPicked}
            onLive={setLive}
            onCommit={(next) => {
              setLive(null)
              set({ stickers: next })
            }}
          >
            <Scaled width={previewW}>{side === 'front' ? <SheetFront data={data} /> : <SheetBack data={data} />}</Scaled>
          </StickerLayer>
        </div>

        <div className="deco-panel">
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
