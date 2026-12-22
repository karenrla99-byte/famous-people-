import { useMemo, useState } from 'react'
import { Art, ArtTile, personArt } from '../../components/Art'
import { usePeople } from '../../lib/people'
import { ScreenTitle, SpeakButton } from '../../components/common'
import type { Person } from '../../data/types'
import { useSettings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'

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

  const q = person.quiz[index]
  const choices = useMemo(() => shuffle(q.choices), [q])
  const showHint = tried.length > 0 && !solved

  const pick = (c: string) => {
    if (solved || tried.includes(c)) return
    if (c === q.answer) {
      setSolved(true)
      say(`딩동댕! ${q.answer}. 조각을 얻었어요.`)
    } else {
      setTried([...tried, c])
      say(`다시 골라 볼까요? 힌트. ${q.hint}`)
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
      <div className="piece-progress" aria-label={`조각 ${index + (solved ? 1 : 0)}개 얻음`}>
        {person.quiz.map((_, i) => {
          const got = i < index || (i === index && solved)
          return (
            <span key={i} className={got ? 'slot got' : i === index ? 'slot now' : 'slot'} aria-hidden>
              {got ? '✓' : i + 1}
            </span>
          )
        })}
      </div>

      <div className="q-head">
        <ArtTile name={q.slot} tint={SLOT_TINT[q.slot]} size={84} />
        <ScreenTitle speech={`${index + 1}번 문제. ${q.question}`}>
          <span className="q-num">{index + 1}번</span> {q.question}
        </ScreenTitle>
      </div>

      <div className="choice-grid">
        {choices.map((c) => {
          const wrong = tried.includes(c)
          const right = solved && c === q.answer
          const who = people.find((p) => p.name === c)
          return (
            <div key={c} className="choice-wrap">
              <button
                type="button"
                className={`choice${wrong ? ' tried' : ''}${right ? ' right' : ''}`}
                onClick={() => pick(c)}
                disabled={solved && !right}
              >
                {who && <ArtTile name={personArt(who)} tint="lime" size={96} className="choice-art" />}
                <span>{c}</span>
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
        <div className="got-piece" role="status">
          <span className="got-piece-icon" aria-hidden>
            <Art name="help-low" size={72} />
          </span>
          <div>
            <div className="got-title">딩동댕! 조각을 얻었어요</div>
            <div className="piece-chip">
              <span aria-hidden>{q.pieceEmoji}</span> {q.pieceText}
            </div>
          </div>
          <button type="button" className="next-btn" onClick={next}>
            {index + 1 >= person.quiz.length ? '소개서 만들러 가기' : '다음 문제'}
          </button>
        </div>
      )}
    </>
  )
}
