import { useEffect, useMemo, useRef, useState } from 'react'
import { ScreenTitle, SpeakButton } from '../../components/common'
import type { HelpLevel, Person } from '../../data/types'
import type { ResolvedArtwork } from '../../lib/artwork'
import { buildPuzzle, PW, type PuzzlePiece, type PuzzleSet } from '../../lib/puzzle'
import { useSettings } from '../../lib/settings'
import { Sparkles } from '../../components/Sparkles'
import { shuffle } from '../../lib/shuffle'
import { useDrag } from '../../lib/useDrag'

interface Props {
  person: Person
  level: HelpLevel
  artwork: ResolvedArtwork
  onDone: () => void
}

/** 자석 거리 (그림 너비에 대한 비율). 하 = 판 아무 데나 놓아도 붙음 */
const SNAP: Record<HelpLevel, number> = { low: 0.6, mid: 0.2, high: 0.12 }
/** 조각 상자 안 조각 크기 (판 배율에 곱함) */
const TRAY_SCALE = 0.3

export function PuzzleStep({ person, level, artwork, onDone }: Props) {
  const { say } = useSettings()
  const [set, setSet] = useState<PuzzleSet | null>(null)
  const [error, setError] = useState(false)
  const [placed, setPlaced] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [peek, setPeek] = useState(false)
  const [boardW, setBoardW] = useState(640)
  const boardRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    buildPuzzle(artwork.url)
      .then((s) => alive && setSet(s))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [artwork.url])

  // 판 크기: 화면 너비·높이에 맞춤
  useEffect(() => {
    const measure = () => {
      const wrapW = wrapRef.current?.clientWidth ?? 900
      const byWidth = Math.max(280, wrapW - (wrapW > 900 ? 360 : 0))
      const byHeight = Math.max(280, ((window.innerHeight - 340) * 4) / 3)
      setBoardW(Math.floor(Math.min(byWidth, byHeight, 900)))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // 밑그림 3초 보기
  useEffect(() => {
    if (!peek) return
    const t = setTimeout(() => setPeek(false), 3000)
    return () => clearTimeout(t)
  }, [peek])

  const scale = boardW / PW
  const order = useMemo(() => (set ? shuffle(set.pieces.map((p) => p.id)) : []), [set])
  const done = set !== null && placed.length === set.pieces.length

  useEffect(() => {
    if (done) say(`퍼즐 완성! ${artwork.caption}`)
    // 완성되는 순간에만 읽어 줌
  }, [done])

  /** 화면 좌표 (조각 가운데) 를 놓았을 때 */
  const tryPlace = (id: number, clientX: number, clientY: number) => {
    const piece = set?.pieces[id]
    const rect = boardRef.current?.getBoundingClientRect()
    if (!piece || !rect) return
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
    const bx = (clientX - rect.left) / scale
    const by = (clientY - rect.top) / scale
    const dist = Math.hypot(bx - (piece.x + piece.w / 2), by - (piece.y + piece.h / 2))
    if (inside && dist <= SNAP[level] * PW) {
      setPlaced((p) => [...p, id])
      setSelected(null)
      setMessage('')
      say('딱 맞아요!')
    } else if (inside) {
      const msg = level === 'high' ? '조금 더 가까이 놓아 봐요. 밑그림을 3초 볼 수 있어요.' : '조금 더 가까이 놓아 봐요.'
      setMessage(msg)
      say(msg)
    }
  }

  const { ghost, bind } = useDrag(
    (id, _slot, x, y) => tryPlace(Number(id), x, y),
    (id) => {
      const n = Number(id)
      const next = selected === n ? null : n
      setSelected(next)
      const msg = next !== null ? '이제 그림판에서 들어갈 자리를 눌러요.' : ''
      setMessage(msg)
      if (msg) say(msg)
    },
  )

  if (error) {
    return (
      <>
        <ScreenTitle speech="퍼즐 그림을 열 수 없어요.">퍼즐 맞추기</ScreenTitle>
        <p className="step-note">그림을 열 수 없어요. 선생님께 말해요.</p>
        <button type="button" className="next-btn" onClick={onDone}>
          넘어가기
        </button>
      </>
    )
  }

  const showSketch = level !== 'high' || peek
  const showLines = level === 'low' || peek
  const pieceById = (id: number): PuzzlePiece | undefined => set?.pieces[id]

  return (
    <>
      <ScreenTitle speech={done ? `퍼즐 완성! ${artwork.caption}` : '퍼즐을 맞춰요. 조각을 끌어서 그림판에 놓아요.'}>
        {done ? '퍼즐 완성!' : '퍼즐을 맞춰요'}
      </ScreenTitle>

      <div className="puzzle-wrap" ref={wrapRef}>
        <div
          ref={boardRef}
          className={`puzzle-board${done ? ' complete' : ''}${selected !== null ? ' ready' : ''}`}
          data-slot="board"
          style={{ width: boardW, height: (boardW * 3) / 4 }}
          onClick={(e) => selected !== null && tryPlace(selected, e.clientX, e.clientY)}
        >
          {!set && <div className="puzzle-loading">조각을 만들고 있어요…</div>}
          {set && !done && showSketch && (
            <img className={`puzzle-sketch level-${level}`} src={set.sketch} alt="" draggable={false} />
          )}
          {set && !done && showLines && <img className="puzzle-lines" src={set.lines} alt="" draggable={false} />}
          {set &&
            placed.map((id) => {
              const p = pieceById(id)!
              return (
                <img
                  key={id}
                  className="puzzle-placed"
                  src={p.src}
                  alt=""
                  draggable={false}
                  style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }}
                />
              )
            })}
          {!done &&
            placed.slice(-1).map((id) => {
              const p = pieceById(id)!
              return (
                <span key={id} className="puzzle-spark" style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }}>
                  <Sparkles />
                </span>
              )
            })}
          {done && set && <img className="puzzle-full" src={set.full} alt={artwork.caption} />}
        </div>

        {!done && (
          <div className="puzzle-tray" aria-label="퍼즐 조각 상자">
            {set &&
              order
                .filter((id) => !placed.includes(id))
                .map((id) => {
                  const p = pieceById(id)!
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`puzzle-piece${selected === id ? ' selected' : ''}${ghost?.id === String(id) ? ' lifting' : ''}`}
                      aria-label={`퍼즐 조각 ${id + 1}`}
                      {...bind(String(id))}
                    >
                      <img
                        src={p.src}
                        alt=""
                        draggable={false}
                        style={{ width: p.w * scale * TRAY_SCALE, height: p.h * scale * TRAY_SCALE }}
                      />
                    </button>
                  )
                })}
            {level === 'high' && set && (
              <button type="button" className="hint-btn peek-btn" onClick={() => setPeek(true)} disabled={peek}>
                {peek ? '보는 중…' : '밑그림 3초 보기'}
              </button>
            )}
          </div>
        )}
        {done && (
          <div className="got-piece puzzle-done-panel" role="status">
            <span className="got-piece-icon" aria-hidden>
              
            </span>
            <div>
              <div className="got-title">{person.name} 퍼즐 완성!</div>
              <div className="piece-chip">{artwork.caption}</div>
            </div>
            <SpeakButton text={artwork.caption} />
            <button type="button" className="next-btn" onClick={onDone}>
              다음
            </button>
          </div>
        )}
      </div>

      {message && !done && (
        <div className="hint-box" role="status">
          <span aria-hidden></span> {message}
        </div>
      )}


      {ghost && set && (
        <img
          className="puzzle-ghost"
          src={pieceById(Number(ghost.id))!.src}
          alt=""
          style={{
            left: ghost.x,
            top: ghost.y,
            width: pieceById(Number(ghost.id))!.w * scale,
            height: pieceById(Number(ghost.id))!.h * scale,
          }}
        />
      )}
    </>
  )
}
