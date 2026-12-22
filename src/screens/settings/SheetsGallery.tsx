import { useSettings } from '../../lib/settings'
import { useCallback, useEffect, useState } from 'react'
import { pagesFor, usePrint } from '../../components/sheet/PrintRoot'
import { Scaled, SheetFront } from '../../components/sheet/SheetView'
import { useSavedRenders } from '../../lib/savedRender'
import { deleteSheet, listSheets, sheetHasBack, type SavedSheet } from '../../lib/sheets'

function when(ts: number) {
  const d = new Date(ts)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** 완성한 소개서 모아 보기 · 모아 인쇄 · 지우기 */
export function SheetsGallery({ onChanged }: { onChanged?: () => void }) {
  const print = usePrint()
  const [sheets, setSheets] = useState<SavedSheet[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const { settings, update } = useSettings()
  const flip = settings.printFlip
  const setFlip = (v: boolean) => update({ printFlip: v })
  const renders = useSavedRenders(sheets ?? [])

  const reload = useCallback(() => listSheets().then(setSheets), [])
  useEffect(() => {
    void reload()
  }, [reload])

  if (!sheets) return null

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const chosen = sheets.filter((s) => picked.includes(s.id))

  const printAll = (mode: 'both' | 'front' | 'back') => {
    const pages = chosen.flatMap((s) => {
      const data = renders.get(s.id)
      if (!data) return []
      return pagesFor(data, mode, { flip, hasBack: sheetHasBack(data), padBlank: true })
    })
    if (pages.length) print(pages)
  }

  const removePicked = async () => {
    if (!window.confirm(`고른 소개서 ${chosen.length}장을 지울까요? 지우면 되돌릴 수 없어요.`)) return
    for (const s of chosen) await deleteSheet(s.id)
    setPicked([])
    await reload()
    onChanged?.()
  }

  return (
    <section>
      <h2>완성한 소개서 ({sheets.length}장)</h2>
      {sheets.length === 0 ? (
        <p className="set-note">아직 완성한 소개서가 없어요. 학생이 소개서를 완성하면 여기에 모여요.</p>
      ) : (
        <>
          <div className="deco-row">
            <button type="button" className="small-btn" onClick={() => setPicked(picked.length === sheets.length ? [] : sheets.map((s) => s.id))}>
              {picked.length === sheets.length ? '모두 풀기' : '모두 고르기'}
            </button>
            <button type="button" className="small-btn" disabled={!chosen.length} onClick={() => printAll('both')}>
              고른 것 양면 인쇄 ({chosen.length})
            </button>
            <button type="button" className="small-btn" disabled={!chosen.length} onClick={() => printAll('front')}>
              앞장만 모아 인쇄
            </button>
            <button type="button" className="small-btn" disabled={!chosen.length} onClick={() => printAll('back')}>
              뒷장만 모아 인쇄
            </button>
            <button type="button" className={flip ? 'small-btn on' : 'small-btn'} aria-pressed={flip} onClick={() => setFlip(!flip)}>
              {flip ? '' : ''} 뒷장 방향 뒤집기
            </button>
            <button type="button" className="small-btn danger" disabled={!chosen.length} onClick={removePicked}>
              고른 것 지우기
            </button>
          </div>
          <div className="gallery-grid">
            {sheets.map((s) => {
              const data = renders.get(s.id)
              const on = picked.includes(s.id)
              return (
                <button key={s.id} type="button" className={on ? 'gallery-card on' : 'gallery-card'} onClick={() => toggle(s.id)} aria-pressed={on}>
                  <span className="gallery-check" aria-hidden>
                    {on ? '' : ''}
                  </span>
                  {data ? (
                    <Scaled width={240}>
                      <SheetFront data={data} />
                    </Scaled>
                  ) : (
                    <div className="gallery-loading" />
                  )}
                  <span className="gallery-meta">
                    <b>{s.fields.name}</b> · {s.fields.maker} · {when(s.createdAt)}
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
