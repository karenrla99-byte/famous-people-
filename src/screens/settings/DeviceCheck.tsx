/**
 * 기기 점검: 수업용 컴퓨터·전자칠판·프린터에서 한 번씩 확인하는 곳
 * (읽어 주기 목소리 / 저장 유지 / 양면 인쇄 방향 / 터치 끌기·누르기 / 화면)
 */
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { usePrint } from '../../components/sheet/PrintRoot'
import type { SheetRender } from '../../lib/sheets'
import { useSettings } from '../../lib/settings'
import { canSpeak, speak } from '../../lib/speech'
import { requestPersistentStorage } from '../../lib/storage'

function useKoVoices(): SpeechSynthesisVoice[] | null {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null)
  useEffect(() => {
    if (!canSpeak()) return
    const read = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ko')))
    read()
    window.speechSynthesis.addEventListener?.('voiceschanged', read)
    // 목소리 목록이 늦게 오는 브라우저가 있다
    const t = setTimeout(read, 1500)
    return () => {
      clearTimeout(t)
      window.speechSynthesis.removeEventListener?.('voiceschanged', read)
    }
  }, [])
  return voices
}

interface StoreInfo {
  persisted: boolean | null
  usage?: number
  quota?: number
}

async function readStore(): Promise<StoreInfo> {
  try {
    const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : null
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : undefined
    return { persisted, usage: est?.usage, quota: est?.quota }
  } catch {
    return { persisted: null }
  }
}

const mb = (n?: number) => (n === undefined ? '?' : `${(n / 1024 / 1024).toFixed(1)}MB`)

/** 끌기·탭-탭 시험 */
function TouchTest() {
  const [pos, setPos] = useState({ x: 20, y: 20 })
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null)
  const [log, setLog] = useState<string[]>([])
  const [tapped, setTapped] = useState(false)
  const areaRef = useRef<HTMLDivElement>(null)
  const kind = (t: string) => (t === 'touch' ? '손가락으' : t === 'pen' ? '펜으' : '마우스')
  const add = (m: string) => setLog((l) => (l.includes(m) ? l : [...l, m]))

  const goalRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLDivElement>(null)
  const hits = () => {
    const a = ballRef.current?.getBoundingClientRect()
    const b = goalRef.current?.getBoundingClientRect()
    if (!a || !b) return false
    const cx = a.left + a.width / 2
    const cy = a.top + a.height / 2
    return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom
  }
  const [inGoal, setInGoal] = useState(false)
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ dx: e.clientX - pos.x, dy: e.clientY - pos.y })
  }
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag || !areaRef.current) return
    const r = areaRef.current.getBoundingClientRect()
    setPos({ x: Math.max(0, Math.min(r.width - 90, e.clientX - drag.dx)), y: Math.max(0, Math.min(r.height - 90, e.clientY - drag.dy)) })
  }
  const up = (e: RPointerEvent<HTMLDivElement>) => {
    setDrag(null)
    const ok = hits()
    setInGoal(ok)
    if (ok) add(`${kind(e.pointerType)}로 끌기 됐어요`)
  }

  return (
    <div className="dc-touch">
      <div className="dc-area" ref={areaRef}>
        <div ref={goalRef} className={inGoal ? 'dc-goal on' : 'dc-goal'}>여기로</div>
        <div
          ref={ballRef}
          className="dc-ball"
          role="button"
          aria-label="끌어 보기 공"
          style={{ left: pos.x, top: pos.y, touchAction: 'none' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={() => setDrag(null)}
        >
          
        </div>
      </div>
      <div className="dc-taptap">
        <button type="button" className={tapped ? 'small-btn on' : 'small-btn'} onPointerUp={(e) => { setTapped(true); add(`${kind(e.pointerType)}로 누르기 됐어요`) }}>
          ① 이걸 누르고
        </button>
        <button
          type="button"
          className="small-btn"
          disabled={!tapped}
          onClick={() => {
            setTapped(false)
            add('탭-탭(누르고 또 누르기) 됐어요')
          }}
        >
          ② 여기를 눌러요
        </button>
      </div>
      <div className="dc-log" role="status">
        {log.length ? log.map((l) => <div key={l}>{l}</div>) : <span className="set-note">동그라미를 "여기로"까지 끌어 보고, ①→② 차례로 눌러 보세요.</span>}
      </div>
    </div>
  )
}

export function DeviceCheck() {
  const { settings, update } = useSettings()
  const print = usePrint()
  const voices = useKoVoices()
  const [store, setStore] = useState<StoreInfo | null>(null)
  const [persistMsg, setPersistMsg] = useState('')
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))

  useEffect(() => {
    void readStore().then(setStore)
    const r = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [])

  const testPrint = () => {
    const data = {} as SheetRender
    print([
      { data, side: 'test-front' },
      { data, side: 'test-back', flip: settings.printFlip },
    ])
  }

  return (
    <section id="device-check">
      <h2>기기 점검</h2>
      <p className="set-note">수업용 컴퓨터·전자칠판·프린터에서 처음 한 번 확인해 주세요.</p>

      <div className="dc-item">
        <h3>읽어 주기 목소리</h3>
        {!canSpeak() ? (
          <p className="warn">이 브라우저는 읽어 주기를 못 해요. 크롬이나 엣지를 써 주세요.</p>
        ) : voices === null ? (
          <p className="set-note">목소리를 찾는 중이에요…</p>
        ) : voices.length ? (
          <p>
            한국어 목소리 {voices.length}개: {voices.map((v) => v.name).join(', ')}
          </p>
        ) : (
          <p className="warn">한국어 목소리가 없어요. 윈도우 설정 → 시간 및 언어 → 음성에서 한국어 음성을 추가하거나, 엣지 브라우저를 써 주세요.</p>
        )}
        <button type="button" className="small-btn" onClick={() => speak('안녕하세요. 빛나는 사람들입니다. 소리가 잘 들리나요?')}>
          시험 읽기
        </button>
      </div>

      <div className="dc-item">
        <h3>저장 유지</h3>
        {store && (
          <p>
            {store.persisted === true
              ? '이 브라우저가 저장한 것을 지우지 않도록 약속했어요.'
              : store.persisted === false
                ? '브라우저 공간이 모자라면 저장한 것이 지워질 수 있어요.'
                : '이 브라우저는 저장 유지 상태를 알려 주지 않아요.'}{' '}
            <span className="set-note">
              (쓰는 공간 {mb(store.usage)} / {mb(store.quota)})
            </span>
          </p>
        )}
        {store?.persisted === false && (
          <button
            type="button"
            className="small-btn"
            onClick={async () => {
              const ok = await requestPersistentStorage()
              setPersistMsg(ok ? '저장 유지를 켰어요.' : '브라우저가 허락하지 않았어요. 즐겨찾기에 추가하거나 자주 쓰면 허락될 수 있어요.')
              setStore(await readStore())
            }}
          >
            저장 유지 요청
          </button>
        )}
        {persistMsg && <p className="set-note">{persistMsg}</p>}
        <p className="set-note">
          시크릿 창, 로그아웃할 때 지워지는 학교 컴퓨터(복원 프로그램)에서는 저장한 것이 사라져요. 확인 방법: 소개서를 하나 만든 뒤 컴퓨터를 다시 켜고 [완성한 소개서]에 남아 있는지 봐요. 사라지면 수업 끝에 꼭 [백업 내보내기]를 해 주세요.
        </p>
      </div>

      <div className="dc-item">
        <h3>양면 인쇄 방향</h3>
        <p className="set-note">
          시험 쪽 2장을 양면으로 인쇄해요. 뒷면 "위쪽"이 앞면과 같은 쪽이면 그대로, 거꾸로면 아래를 [켜기]로 바꿔요. 인쇄 창에서 용지 A4 · 가로 · 양면(짧은 쪽으로 넘기기) · 여백 없음(또는 기본)을 골라요.
        </p>
        <div className="dc-row">
          <button type="button" className="small-btn" onClick={testPrint}>
            시험 쪽 인쇄
          </button>
          <span>뒷장 방향 뒤집기</span>
          <div className="seg">
            <button type="button" className={settings.printFlip ? '' : 'on'} onClick={() => update({ printFlip: false })}>
              끄기
            </button>
            <button type="button" className={settings.printFlip ? 'on' : ''} onClick={() => update({ printFlip: true })}>
              켜기
            </button>
          </div>
        </div>
        <p className="set-note">여기서 정한 것은 소개서 인쇄 화면에도 그대로 쓰여요.</p>
      </div>

      <div className="dc-item">
        <h3>전자칠판 터치</h3>
        <TouchTest />
      </div>

      <div className="dc-item">
        <h3>화면</h3>
        <p>
          지금 화면 {size.w}×{size.h} · 배율 {window.devicePixelRatio}
          {size.w < 1024 && <span className="warn"> — 화면이 좁아요. [크게] 단추로 전체 화면을 써 보세요.</span>}
        </p>
        <p className="set-note">전체 화면: {document.fullscreenEnabled ? '쓸 수 있어요' : '이 브라우저는 못 써요'}</p>
      </div>
    </section>
  )
}
