import { builtinScene } from '../../data/pictures'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArtTile, personArt, personTint, type ArtName, type Tint } from '../../components/Art'
import { SpeakButton } from '../../components/common'
import { Icon } from '../../components/Icon'
import type { Person } from '../../data/types'
import { useScenes } from '../../lib/scenes'
import { useSettings } from '../../lib/settings'

/** 이야기 문장마다 어울리는 그림 (낱말로 고른다. 위에 있는 것이 먼저) */
const LINE_ART: [RegExp, ArtName, Tint][] = [
  [/강릉/, 'gangneung', 'sky'],
  [/풀과 벌레|그림으로/, 'insects', 'sun'],
  [/홍길동/, 'story-book', 'sun'],
  [/시를|시는/, 'poem', 'coral'],
  [/어머니|아들|동생|누나/, 'great', 'coral'],
  [/지폐/, 'shine', 'sun'],
  [/거북선|배로/, 'turtle-ship', 'sky'],
  [/한글|훈민정음/, 'hangul', 'sun'],
  [/만세|독립/, 'flag', 'lime'],
  [/스케이트|스케이팅/, 'skate', 'sky'],
  [/축구|골을/, 'ball', 'lime'],
  [/메달|상을 받/, 'trophy', 'sun'],
  [/기억|존경|사랑|멋|자랑|바랐|꿈/, 'great', 'coral'],
  [/만들|발명|새로운/, 'invent', 'sun'],
  [/지키|지켰|싸우|싸웠|이겼|쳐들어|전쟁|장군|물리/, 'defend', 'sky'],
  [/선수|경기|대회|운동/, 'sport', 'coral'],
  [/글|책|공부|학생|배우/, 'writing', 'lime'],
  [/\d+년|태어|그때|어릴/, 'whenWhere', 'sky'],
]

function lineArt(person: Person, i: number): [ArtName, Tint] {
  if (i === 0) return [personArt(person), personTint(person)]
  const hit = LINE_ART.find(([re]) => re.test(person.story[i]))
  return hit ? [hit[1], hit[2]] : ['deed', 'sun']
}

/** 이야기 한 장의 그림: 올린 그림 → 앱에 들어 있는 그림 → 문장에 어울리는 그림 */
export function ScenePic({ person, page }: { person: Person; page: number }) {
  const scene = useScenes(person.id)[page] ?? builtinScene(person.id, person.story[page] ?? '')
  const [art, tint] = lineArt(person, page)
  return scene ? <img className="book-pic" src={scene} alt="" draggable={false} /> : <ArtTile name={art} tint={tint} className="book-pic" />
}

/** 이만큼 옆으로 밀면 넘어간다 */
const SWIPE = 60

interface Props {
  person: Person
  /** 마지막 장에서 누르는 단추 */
  doneLabel?: string
  onNext: () => void
}

/** 이야기 그림책: 한 장에 한 문장. 옆으로 밀거나 [이전]·[다음]으로 넘긴다 */
export function StoryStep({ person, doneLabel = '다 읽었어요', onNext }: Props) {
  const { settings, say } = useSettings()
  const [{ page, dir }, setView] = useState({ page: 0, dir: 0 })
  const start = useRef<{ x: number; y: number; id: number } | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)

  const total = person.story.length
  const last = page >= total - 1
  const line = person.story[page] ?? ''

  useEffect(() => {
    if (settings.speechMode === 'auto') say(page === 0 ? `${person.name} 이야기. ${line}` : line)
    // 장을 넘길 때만 읽는다
  }, [page])

  const turn = (d: 1 | -1) => {
    const to = page + d
    if (to >= 0 && to < total) setView({ page: to, dir: d })
  }

  const slide = (dx: number) => {
    if (pageRef.current) pageRef.current.style.translate = dx ? `${dx}px 0` : ''
  }
  const swipe = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (start.current?.id !== e.pointerId) return
      const dx = e.clientX - start.current.x
      // 더 넘길 장이 없는 쪽은 조금만 끌린다
      const stuck = dx > 0 ? page === 0 : last
      slide(stuck ? dx * 0.15 : dx * 0.6)
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const s = start.current
      if (s?.id !== e.pointerId) return
      start.current = null
      slide(0)
      const dx = e.clientX - s.x
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - s.y)) turn(dx < 0 ? 1 : -1)
    },
    onPointerCancel: () => {
      start.current = null
      slide(0)
    },
  }

  return (
    <section className="book" aria-label={`${person.name} 이야기`}>
      <h1 className="book-title">{person.name} 이야기</h1>
      <button type="button" className="book-turn prev" onClick={() => turn(-1)} disabled={page === 0}>
        <Icon name="back" size={44} />
        이전
      </button>
      <div className="book-page" ref={pageRef} {...swipe}>
        <div key={page} className={`book-sheet${dir > 0 ? ' from-right' : dir < 0 ? ' from-left' : ''}`}>
          <ScenePic person={person} page={page} />
          <div className="book-line">
            <p>{line}</p>
            <SpeakButton text={line} />
          </div>
        </div>
      </div>
      <button type="button" className="book-turn next" onClick={() => turn(1)} disabled={last}>
        <Icon name="next" size={44} />
        다음
      </button>
      <div className="book-foot">
        <div className="book-dots" role="img" aria-label={`${total}장 중 ${page + 1}장`}>
          {person.story.map((_, i) => (
            <span key={i} className={i === page ? 'on' : ''} />
          ))}
        </div>
        {last && (
          <button type="button" className="next-btn" onClick={onNext}>
            {doneLabel}
          </button>
        )}
      </div>
    </section>
  )
}
