import { LessonPic } from '../../components/Pic'
import { useMemo, useState } from 'react'
import { BackButton, ScreenTitle, SpeakButton } from '../../components/common'
import { CARDS, LESSON_QUIZ, PROMISES, type LessonCard } from '../../data/copyright'
import { useSettings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import { stopSpeaking } from '../../lib/speech'
import { DoctorStamp, LessonExtra } from './LessonExtras'

type Phase = { name: 'card'; i: number } | { name: 'quiz'; i: number } | { name: 'stamp' }

function cardSpeech(c: LessonCard) {
  return `${c.id}번 카드. ${c.title}. ${c.lines.join(' ')}`
}

function CardBody({ card }: { card: LessonCard }) {
  return (
    <div className="lesson-card">
      <ul className="lesson-lines">
        {card.lines.map((l) => (
          <li key={l}>
            <span>{l}</span>
            <SpeakButton text={l} />
          </li>
        ))}
      </ul>
      <LessonExtra kind={card.extra} />
    </div>
  )
}

/** 진행 표시: 카드 7장 → 퀴즈 7문제 → 도장 */
function Progress({ phase }: { phase: Phase }) {
  const cardNow = phase.name === 'card' ? phase.i : CARDS.length
  const quizNow = phase.name === 'quiz' ? phase.i : phase.name === 'stamp' ? LESSON_QUIZ.length : -1
  return (
    <div className="lesson-progress" aria-hidden>
      {CARDS.map((c, i) => (
        <span key={c.id} className={i < cardNow ? 'lp done' : i === cardNow ? 'lp now' : 'lp'}>
          {i < cardNow ? '✓' : c.id}
        </span>
      ))}
      <span className="lp-sep"></span>
      {LESSON_QUIZ.map((_, i) => (
        <span key={i} className={i < quizNow ? 'lp done q' : i === quizNow ? 'lp now q' : 'lp q'}>
          {i < quizNow ? '✓' : ''}
        </span>
      ))}
      <span className={phase.name === 'stamp' ? 'lp stamp on' : 'lp stamp'}></span>
    </div>
  )
}

function QuizView({ index, onNext }: { index: number; onNext: () => void }) {
  const { say } = useSettings()
  const q = LESSON_QUIZ[index]
  const card = CARDS.find((c) => c.id === q.card)!
  const choices = useMemo(() => shuffle(q.choices), [q])
  const [tried, setTried] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const [peek, setPeek] = useState(false)

  const pick = (c: string) => {
    if (solved || tried.includes(c)) return
    if (c === q.answer) {
      setSolved(true)
      say(`딩동댕! ${q.praise}`)
    } else {
      setTried([...tried, c])
      say(`다시 골라 볼까요? 힌트. ${card.key}`)
    }
  }

  return (
    <>
      <ScreenTitle speech={`${index + 1}번 문제. ${q.question}`}>
        <span className="q-num">{index + 1}번</span> {q.question}
      </ScreenTitle>
      <div className="choice-grid">
        {choices.map((c) => {
          const right = solved && c === q.answer
          return (
            <div key={c} className="choice-wrap">
              <button
                type="button"
                className={`choice${tried.includes(c) ? ' tried' : ''}${right ? ' right' : ''}`}
                onClick={() => pick(c)}
                disabled={solved && !right}
              >
                {c}
              </button>
              <SpeakButton text={c} />
            </div>
          )
        })}
      </div>

      {tried.length > 0 && !solved && (
        <div className="hint-box" role="status">
          <span aria-hidden></span> 다시 골라 볼까요? <b>{card.key}</b>
          <SpeakButton text={card.key} />
          <button type="button" className="small-btn" onClick={() => setPeek(true)}>
            <LessonPic id={card.id} e={card.emoji} /> {card.id}번 카드 다시 보기
          </button>
        </div>
      )}

      {solved && (
        <div className="got-piece" role="status">
          <span className="got-piece-icon" aria-hidden>
            
          </span>
          <div>
            <div className="got-title">딩동댕!</div>
            <div>{q.praise}</div>
          </div>
          <button type="button" className="next-btn" onClick={onNext}>
            {index + 1 >= LESSON_QUIZ.length ? '도장 받으러 가기' : '다음 문제'}
          </button>
        </div>
      )}

      {peek && (
        <div className="modal-backdrop" onClick={() => setPeek(false)}>
          <div className="modal lesson-peek" role="dialog" aria-label={`${card.id}번 카드`} onClick={(e) => e.stopPropagation()}>
            <h2>
              <LessonPic id={card.id} e={card.emoji} /> {card.id}번 카드 · {card.title}
            </h2>
            <CardBody card={card} />
            <button type="button" className="next-btn" onClick={() => setPeek(false)}>
              문제로 돌아가기
            </button>
          </div>
        </div>
      )}
    </>
  )
}

/** 출처·저작권 배우기: 카드 7장 → 퀴즈 → 출처 박사 도장 */
export function CopyrightLesson({ onHome }: { onHome: () => void }) {
  const [phase, setPhase] = useState<Phase>({ name: 'card', i: 0 })

  const go = (p: Phase) => {
    stopSpeaking()
    setPhase(p)
    window.scrollTo(0, 0)
  }

  const back = () => {
    if (phase.name === 'card') return phase.i === 0 ? onHome() : go({ name: 'card', i: phase.i - 1 })
    if (phase.name === 'quiz') return phase.i === 0 ? go({ name: 'card', i: CARDS.length - 1 }) : go({ name: 'quiz', i: phase.i - 1 })
    go({ name: 'quiz', i: LESSON_QUIZ.length - 1 })
  }

  let body
  if (phase.name === 'card') {
    const card = CARDS[phase.i]
    const last = phase.i === CARDS.length - 1
    body = (
      <>
        <ScreenTitle speech={cardSpeech(card)}>
          <span className="q-num">{card.id}</span> <span aria-hidden><LessonPic id={card.id} e={card.emoji} /></span> {card.title}
        </ScreenTitle>
        <CardBody card={card} />
        <div className="btn-pair">
          {phase.i > 0 && (
            <button type="button" className="sub-btn" onClick={back}>
              앞 카드
            </button>
          )}
          <button type="button" className="next-btn" onClick={() => go(last ? { name: 'quiz', i: 0 } : { name: 'card', i: phase.i + 1 })}>
            {last ? '퀴즈 풀러 가기' : '다음 카드'}
          </button>
        </div>
      </>
    )
  } else if (phase.name === 'quiz') {
    body = (
      <QuizView
        key={phase.i}
        index={phase.i}
        onNext={() => go(phase.i + 1 >= LESSON_QUIZ.length ? { name: 'stamp' } : { name: 'quiz', i: phase.i + 1 })}
      />
    )
  } else {
    body = (
      <>
        <ScreenTitle speech={`축하해요! 출처 박사 도장을 받았어요. 출처 박사 약속. ${PROMISES.join('. ')}.`}>출처 박사가 되었어요!</ScreenTitle>
        <div className="stamp-wrap">
          <DoctorStamp />
        </div>
        <div className="promise-box">
          <div className="promise-title">출처 박사 약속</div>
          <ol>
            {PROMISES.map((p) => (
              <li key={p}>
                <span>{p}</span>
                <SpeakButton text={p} />
              </li>
            ))}
          </ol>
        </div>
        <div className="btn-pair">
          <button type="button" className="sub-btn" onClick={() => go({ name: 'card', i: 0 })}>
            카드 다시 보기
          </button>
          <button type="button" className="next-btn" onClick={onHome}>
            처음으로
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="screen lesson">
      <BackButton onClick={back} />
      <Progress phase={phase} />
      {body}
    </div>
  )
}
