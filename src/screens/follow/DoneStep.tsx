import { useEffect, useRef, useState } from 'react'
import { ScreenTitle } from '../../components/common'
import { pagesFor, usePrint } from '../../components/sheet/PrintRoot'
import { Scaled, SheetBack, SheetFront } from '../../components/sheet/SheetView'
import { canShareFiles, downloadBlob, nodeToPng, pngsToPdf, safeName, shareFiles } from '../../lib/exporter'
import { useSettings } from '../../lib/settings'
import type { HelpLevel } from '../../data/types'
import { newSheetId, saveSheet, sheetHasBack, type SheetRender } from '../../lib/sheets'

interface Props {
  data: SheetRender
  /** 보관할 때 쓰는 인물 id */
  personId: string
  level: HelpLevel
  /** 수준 1: 모은 퍼즐 조각 수 */
  pieces?: number
  onSaved: () => void
  onAgain: () => void
  againLabel?: string
  onHome: () => void
}

/** 완성: 인쇄 / 이미지·PDF 저장 / 보내기 (수준 1·2 같이 씀) */
export function DoneStep({ data, personId, level, pieces = 0, onSaved, onAgain, againLabel = '다른 인물 하기', onHome }: Props) {
  const { settings, say } = useSettings()
  const print = usePrint()
  const decor = data.decor
  const hasBack = sheetHasBack(data)
  const hasLineArt = !!data.lineArtUrl
  // 뒷장 방향 뒤집기는 설정 > 기기 점검에서 한 번 정한다
  const flip = settings.printFlip
  const [more, setMore] = useState(false)
  const [colorIn, setColorIn] = useState(false)
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState<'saving' | 'saved' | 'failed'>('saving')
  const frontRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const savedOnce = useRef(false)
  const previewW = Math.min(520, Math.floor((window.innerWidth - 120) / (hasBack ? 2 : 1)))

  // 완성 소개서를 이 브라우저(IndexedDB)에 보관
  useEffect(() => {
    if (savedOnce.current) return
    savedOnce.current = true
    ;(async () => {
      try {
        let photo: { blob: Blob; credit: string } | undefined
        if (data.photoUrl) {
          // 다른 사이트 사진을 못 받아 오면 사진 없이라도 보관한다
          const blob = await fetch(data.photoUrl)
            .then((r) => (r.ok ? r.blob() : undefined))
            .catch(() => undefined)
          if (blob) photo = { blob, credit: data.photoCredit ?? '' }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { photoUrl: _p, artworkUrl: _a, lineArtUrl: _l, decor: _d, ...fields } = data
        await saveSheet({ id: newSheetId(), createdAt: Date.now(), personId, level, fields, photo, decor })
        setSaved('saved')
        onSaved()
      } catch {
        setSaved('failed')
      }
    })()
    // 한 번만 저장
  }, [])

  const base = safeName(`${data.name}-소개서-${data.maker}`)

  const makePngs = async (): Promise<{ front: Blob; back?: Blob }> => {
    const front = await nodeToPng(frontRef.current!.firstElementChild as HTMLElement)
    const back = hasBack ? await nodeToPng(backRef.current!.firstElementChild as HTMLElement) : undefined
    return { front, back }
  }

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return
    setBusy(label)
    setNote('')
    try {
      await fn()
    } catch {
      setNote('만들지 못했어요. 다시 눌러 주세요.')
    } finally {
      setBusy('')
    }
  }

  const savePng = () =>
    run('그림 만드는 중…', async () => {
      const { front, back } = await makePngs()
      downloadBlob(front, `${base}-앞장.png`)
      if (back) setTimeout(() => downloadBlob(back, `${base}-뒷장.png`), 400)
      setNote('그림 파일을 저장했어요. (다운로드 폴더)')
    })

  const savePdf = () =>
    run('PDF 만드는 중…', async () => {
      const { front, back } = await makePngs()
      downloadBlob(await pngsToPdf(back ? [front, back] : [front]), `${base}.pdf`)
      setNote('PDF를 저장했어요. (다운로드 폴더)')
    })

  const share = () =>
    run('보낼 준비 중…', async () => {
      const { front, back } = await makePngs()
      const files = [new File([front], `${base}-앞장.png`, { type: 'image/png' })]
      if (back) files.push(new File([back], `${base}-뒷장.png`, { type: 'image/png' }))
      const r = await shareFiles(files, `${data.name} 소개서`)
      if (r === 'unsupported') setNote('이 기기에서는 보내기를 할 수 없어요. 그림으로 저장해서 올려 주세요.')
    })

  const doPrint = (mode: 'both' | 'front' | 'back') => {
    say(mode === 'both' ? '양면 인쇄' : mode === 'front' ? '앞장만 인쇄' : '뒷장만 인쇄')
    print(pagesFor(data, mode, { flip, colorIn, hasBack }))
  }

  return (
    <>
      <ScreenTitle speech={`완성했어요! ${data.name} 소개서예요. 인쇄하거나 저장해요.`}>완성했어요!</ScreenTitle>
      <p className="step-note">
        {pieces > 0 && <>퍼즐 조각 {pieces}개를 모았어요. </>}
        {saved === 'saved' && '이 컴퓨터에 보관했어요.'}
        {saved === 'failed' && '이 컴퓨터에 보관하지 못했어요. 그림이나 PDF로 저장해 주세요.'}
      </p>

      <div className="done-previews">
        <figure>
          <Scaled width={previewW}>
            <SheetFront data={data} />
          </Scaled>
          <figcaption>앞장</figcaption>
        </figure>
        {hasBack && (
          <figure>
            <Scaled width={previewW}>
              <SheetBack data={data} colorIn={colorIn} />
            </Scaled>
            <figcaption>뒷장{colorIn ? ' (색칠용)' : ''}</figcaption>
          </figure>
        )}
      </div>

      <div className="out-panel">
        <div className="out-group">
          <div className="deco-label">인쇄</div>
          <div className="deco-row">
            <button type="button" className="out-btn primary" onClick={() => doPrint(hasBack ? 'both' : 'front')}>
              {hasBack ? '양면 인쇄' : '인쇄'}
            </button>
          </div>
          {(hasBack || hasLineArt) && (
            <button type="button" className="more-toggle" aria-expanded={more} onClick={() => setMore(!more)}>
              {more ? '접기' : '다른 인쇄 방법'}
            </button>
          )}
          {more && (
            <div className="deco-row">
              {hasBack && (
                <button type="button" className="out-btn" onClick={() => doPrint('front')}>
                  앞장만
                </button>
              )}
              {hasBack && (
                <button type="button" className="out-btn" onClick={() => doPrint('back')}>
                  뒷장만
                </button>
              )}
              {hasBack && hasLineArt && (
                <button type="button" className={colorIn ? 'out-toggle on' : 'out-toggle'} aria-pressed={colorIn} onClick={() => setColorIn(!colorIn)}>
                  색칠용 뒷장
                </button>
              )}
            </div>
          )}
        </div>

        <div className="out-group">
          <div className="deco-label">저장·보내기</div>
          <div className="deco-row">
            <button type="button" className="out-btn" onClick={savePng} disabled={!!busy}>
              그림으로 저장
            </button>
            <button type="button" className="out-btn" onClick={savePdf} disabled={!!busy}>
              PDF로 저장
            </button>
            {canShareFiles() && (
              <button type="button" className="out-btn" onClick={share} disabled={!!busy}>
                보내기
              </button>
            )}
            {settings.padletUrl && (
              <a className="out-btn link" href={settings.padletUrl} target="_blank" rel="noopener noreferrer">
                패들릿 열기
              </a>
            )}
          </div>
        </div>
      </div>

      {(busy || note) && (
        <div className="hint-box" role="status">
          {busy || note}
        </div>
      )}

      <div className="btn-pair">
        <button type="button" className="next-btn" onClick={onAgain}>
          {againLabel}
        </button>
        <button type="button" className="sub-btn" onClick={onHome}>
          처음으로
        </button>
      </div>

      {/* 이미지·PDF 저장용: 화면 밖에 원래 크기로 그림 */}
      <div className="export-stage" aria-hidden>
        <div ref={frontRef}>
          <SheetFront data={data} />
        </div>
        {hasBack && (
          <div ref={backRef}>
            <SheetBack data={data} colorIn={colorIn} />
          </div>
        )}
      </div>
    </>
  )
}
