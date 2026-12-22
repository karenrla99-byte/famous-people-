import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { SheetRender } from '../../lib/sheets'
import { SheetBack, SheetFront, TestPage } from './SheetView'

export interface PrintPage {
  data: SheetRender
  /** blank: 양면 인쇄에서 뒷장이 없는 소개서의 빈 쪽 (앞·뒤 짝을 맞춤) */
  side: 'front' | 'back' | 'blank' | 'test-front' | 'test-back'
  /** 뒷장 방향 뒤집기 (양면 인쇄에서 뒷면이 거꾸로 나오는 프린터용) */
  flip?: boolean
  /** 색칠용 선그림으로 */
  colorIn?: boolean
}

const PrintContext = createContext<(pages: PrintPage[]) => void>(() => {})

export function usePrint() {
  return useContext(PrintContext)
}

/** 인쇄할 쪽만 body 바로 아래에 그리고, @media print 에서 앱 대신 보여 줌 */
export function PrintProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<PrintPage[] | null>(null)

  const print = useCallback((p: PrintPage[]) => setPages(p), [])

  useEffect(() => {
    if (!pages) return
    let cancelled = false
    const root = document.querySelector('.print-root')
    const imgs = Array.from(root?.querySelectorAll('img') ?? [])
    Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined)))).then(() => {
      if (cancelled) return
      requestAnimationFrame(() => {
        window.print()
        // 인쇄 창이 닫히면 비움
        setPages(null)
      })
    })
    return () => {
      cancelled = true
    }
  }, [pages])

  return (
    <PrintContext.Provider value={print}>
      {children}
      {createPortal(
        <div className="print-root" aria-hidden>
          {pages?.map((p, i) => (
            <div key={i} className={`print-page${p.flip ? ' flip' : ''}`}>
              {p.side === 'front' ? (
                <SheetFront data={p.data} />
              ) : p.side === 'back' ? (
                <SheetBack data={p.data} colorIn={p.colorIn} />
              ) : p.side === 'test-front' || p.side === 'test-back' ? (
                <TestPage side={p.side === 'test-front' ? 'front' : 'back'} />
              ) : null}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </PrintContext.Provider>
  )
}

/** 소개서 한 장의 인쇄 쪽 목록 */
export function pagesFor(
  data: SheetRender,
  mode: 'both' | 'front' | 'back',
  opts: { flip?: boolean; colorIn?: boolean; hasBack: boolean; padBlank?: boolean },
): PrintPage[] {
  const out: PrintPage[] = []
  if (mode !== 'back') out.push({ data, side: 'front' })
  if (mode !== 'front' && opts.hasBack) out.push({ data, side: 'back', flip: opts.flip, colorIn: opts.colorIn })
  else if (mode === 'both' && opts.padBlank) out.push({ data, side: 'blank' })
  return out
}
