import { Pic } from '../../components/Pic'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Art, ArtTile, personArt } from '../../components/Art'
import { usePeople } from '../../lib/people'
import { ScreenTitle, SpeakButton } from '../../components/common'
import type { Person } from '../../data/types'
import { useSettings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import { Sparkles } from '../../components/Sparkles'
import { flyTo } from '../../lib/motion'
import { stopSpeaking } from '../../lib/speech'
import { allHavePics, ChoicePic } from '../../components/ChoicePic'
import { HintPopup } from './HintPopup'
import { StoryStep } from './StoryStep'

interface Props {
  person: Person
  /** 모두 끝나면 얻은 조각 수 */
  onDone: (pieces: number) => void
}

/**
 * 문제 5개. 틀려도 감점·실패 표시 없이 힌트를 주고 다시 고른다.
 * 맞히면 퍼즐 조각을 하나 얻는다 (모든 도움 단계에서).
 */
const SLOT_TINT = { who: 'sun', whenWhere: 'sky', job: 'lime', deed: 'sun', great: 'coral' } as const

export function QuizStep({ person, onDone }: Props) {
  const { say } = useSettings()
  const { people } = usePeople()
  const [index, setIndex] = useState(0)
  const [tried, setTried] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const [storyOpen, setStoryOpen] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)
  const flyRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLSpanElement>(null)
  const rightRef = useRef<HTMLButtonElement>(null)

  // 맞히면 고른 보기에서 진행 칸으로 조각이 날아간다 (다음 단추는 기다리지 않고 바로 누를 수 있다)
  useLayoutEffect(() => {
    if (!solved || !flyRef.current || !slotRef.current || !rightRef.current) return
    const a = flyTo(flyRef.current, rightRef.current.getBoundingClientRect(), slotRef.current.getBoundingClientRect())
    return () => a?.cancel()
  }, [solved])

  const closeStory = () => {
    stopSpeaking()
    setStoryOpen(false)
  }

  const q = person.quiz[index]
  const choices = useMemo(() => shuffle(q.choices), [q])
  const isPerson = (c: string) => people.some((p) => p.name === c)
  const pics = !choices.some(isPerson) && allHavePics(choices)
  const showHint = tried.length > 0 && !solved

  const pick = (c: string) => {
    if (solved || tried.includes(c)) return
    if (c === q.answer) {
      setSolved(true)
      say(`딩동댕! ${q.answer}. 조각을 얻었어요.`)
    } else {
      setTried([...tried, c])
      // 두 번째로 틀리면 힌트 창이 저절로 열린다 (창이 스스로 읽어 준다)
      if (tried.length + 1 >= 2) setHintOpen(true)
      else say(`다시 골라 볼까요? 힌트. ${q.hint}`)
    }
  }

  const next = () => {
    if (index + 1 >= person.quiz.length) {
      onDone(person.quiz.length)
      return
    }
    setIndex(index + 1)
    setTried([])
    setSolved(false)
  }

  return (
    <>
      <div className="q-tools">
        <div className="piece-progress" aria-label={`조각 ${index + (solved ? 1 : 0)}개 얻음`}>
          {person.quiz.map((_, i) => {
            const got = i < index || (i === index && solved)
            return (
              <span key={i} ref={i === index ? slotRef : undefined} className={got ? (i === index ? 'slot got just' : 'slot got') : i === index ? 'slot now' : 'slot'} aria-hidden>
                {got ? '✓' : i + 1}
              </span>
            )
          })}
        </div>
        <button type="button" className="sub-btn" onClick={() => setStoryOpen(true)}>
          <Art name="follow" size={44} />
          이야기 다시 보기
        </button>
        <button type="button" className="sub-btn" onClick={() => setHintOpen(true)} disabled={solved}>
          <Art name="invent" size={44} />
          힌트
        </button>
      </div>

      <div className="q-head">
        <ArtTile name={q.slot} tint={SLOT_TINT[q.slot]} size={84} />
        <ScreenTitle speech={`${index + 1}번 문제. ${q.question}`}>
          <span className="q-num">{index + 1}번</span> {q.question}
        </ScreenTitle>
      </div>

      <div className="choice-grid" key={index}>
        {choices.map((c) => {
          const wrong = tried.includes(c)
          const right = solved && c === q.answer
          const who = people.find((p) => p.name === c)
          return (
            <div key={c} className="choice-wrap">
              <button
                type="button"
                ref={right ? rightRef : undefined}
                className={`choice${wrong ? ' tried' : ''}${right ? ' right' : ''}`}
                onClick={() => pick(c)}
                disabled={solved && !right}
              >
                {who && <ArtTile name={personArt(who)} tint="lime" size={96} className="choice-art" />}
                {pics && <ChoicePic text={c} />}
                <span>{c}</span>
                {right && <Sparkles />}
              </button>
              <SpeakButton text={c} />
            </div>
          )
        })}
      </div>

      {showHint && (
        <div className="hint-box" role="status">
          <span aria-hidden></span> 다시 골라 볼까요? <b>{q.hint}</b>
          <SpeakButton text={q.hint} />
        </div>
      )}

      {solved && (
        <div className="fly-piece" ref={flyRef} aria-hidden>
          <Art name="help-low" size={96} />
        </div>
      )}
      {solved && (
        <div className="got-piece" role="status">
          <span className="got-piece-icon" aria-hidden>
            <Art name="help-low" size={72} />
          </span>
          <div>
            <div className="got-title">딩동댕! 조각을 얻었어요</div>
            <div className="piece-chip">
              <span aria-hidden><Pic e={q.pieceEmoji} /></span> {q.pieceText}
            </div>
          </div>
          <button type="button" className="next-btn" onClick={next}>
            {index + 1 >= person.quiz.length ? '소개서 만들러 가기' : '다음 문제'}
          </button>
        </div>
      )}

      {hintOpen && (
        <HintPopup
          person={person}
          q={q}
          onClose={() => {
            stopSpeaking()
            setHintOpen(false)
          }}
        />
      )}
      {storyOpen && (
        <div className="modal-backdrop">
          <div className="modal story-modal" role="dialog" aria-modal="true" aria-label={`${person.name} 이야기 다시 보기`}>
            <button type="button" className="sub-btn" onClick={closeStory}>
              닫기
            </button>
            <StoryStep person={person} doneLabel="문제로 돌아가기" onNext={closeStory} />
          </div>
        </div>
      )}
    </>
  )
}
