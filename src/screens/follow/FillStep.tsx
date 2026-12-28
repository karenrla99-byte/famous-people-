import { Pic } from '../../components/Pic'
import { useMemo, useState } from 'react'
import { ScreenTitle, SpeakButton } from '../../components/common'
import { VoiceTextInput } from '../../components/VoiceTextInput'
import type { HelpLevel, Person, QuizItem, QuizSlot } from '../../data/types'
import { useSettings } from '../../lib/settings'
import { josa } from '../../lib/josa'
import { Sparkles } from '../../components/Sparkles'
import { shuffle } from '../../lib/shuffle'
import { useDrag } from '../../lib/useDrag'
import { SHEET_SLOTS, type SheetAnswers } from './types'

interface Props {
  person: Person
  level: HelpLevel
  /** 앞으로 돌아왔을 때 이미 채운 칸 */
  initial: SheetAnswers
  onDone: (answers: SheetAnswers) => void
}

/** 조각으로 채우는 칸 (멋진 점은 보기 고르기/쓰기) */
const PIECE_SLOTS: QuizSlot[] = ['who', 'whenWhere', 'job', 'deed']

export function FillStep({ person, level, initial, onDone }: Props) {
  const { say } = useSettings()
  const [answers, setAnswers] = useState<SheetAnswers>(initial)
  const [selected, setSelected] = useState<QuizSlot | null>(null)
  const [message, setMessage] = useState('')
  /** 방금 넣은 칸 (쏙 들어가며 반짝인다) */
  const [landed, setLanded] = useState<QuizSlot | null>(null)
  const [hints, setHints] = useState<QuizSlot[]>([])

  const quizBySlot = useMemo(() => {
    const m = new Map<QuizSlot, QuizItem>()
    person.quiz.forEach((q) => m.set(q.slot, q))
    return m
  }, [person])

  const tray = useMemo(() => shuffle(PIECE_SLOTS.filter((s) => quizBySlot.has(s))), [quizBySlot])
  const writing = level === 'high'

  const place = (piece: QuizSlot, slot: QuizSlot) => {
    const q = quizBySlot.get(piece)
    if (!q) return
    if (piece === slot) {
      setAnswers((a) => ({ ...a, [slot]: q.pieceText }))
      setLanded(slot)
      setSelected(null)
      setMessage('')
      say(`잘했어요! ${q.pieceText}`)
    } else {
      const label = SHEET_SLOTS.find((s) => s.slot === piece)?.label ?? ''
      const msg = `이 칸이 아니에요. "${q.pieceText}"${josa(q.pieceText, '은', '는')} '${label}' 칸에 넣어 봐요.`
      setMessage(msg)
      say(msg)
    }
  }

  const { ghost, overSlot, bind } = useDrag(
    (id, slot) => {
      if (slot && PIECE_SLOTS.includes(slot as QuizSlot)) place(id as QuizSlot, slot as QuizSlot)
    },
    (id) => {
      const next = selected === id ? null : (id as QuizSlot)
      setSelected(next)
      setMessage(next ? '이제 넣을 칸을 눌러요.' : '')
      if (next) say(`${quizBySlot.get(next)?.pieceText}. 이제 넣을 칸을 눌러요.`)
    },
    true,
  )

  const tapSlot = (slot: QuizSlot) => {
    if (answers[slot]) return
    if (selected) place(selected, slot)
    else {
      const msg = '먼저 아래에서 조각을 눌러요.'
      setMessage(msg)
      say(msg)
    }
  }

  const setText = (slot: QuizSlot, v: string) => setAnswers((a) => ({ ...a, [slot]: v }))
  const allDone = SHEET_SLOTS.every((s) => (answers[s.slot] ?? '').trim().length > 0)

  const pieceLabel = (slot: QuizSlot) => {
    const q = quizBySlot.get(slot)!
    return (
      <>
        {level === 'low' && (
          <span className="piece-emoji" aria-hidden>
            <Pic e={q.pieceEmoji} />
          </span>
        )}
        <span>{q.pieceText}</span>
      </>
    )
  }

  const renderBlank = (slot: QuizSlot) => {
    const filled = answers[slot]
    if (writing) {
      const q = quizBySlot.get(slot)
      return (
        <div className="write-cell">
          <VoiceTextInput
            label={SHEET_SLOTS.find((s) => s.slot === slot)?.label ?? ''}
            value={answers[slot] ?? ''}
            onChange={(v) => setText(slot, v)}
            multiline={slot === 'deed' || slot === 'great'}
            placeholder="여기에 써요"
          />
          {q && slot !== 'great' && (
            hints.includes(slot) ? (
              <div className="write-hint">
                {q.pieceText} <SpeakButton text={q.pieceText} />
              </div>
            ) : (
              <button type="button" className="hint-btn" onClick={() => setHints([...hints, slot])}>
                힌트
              </button>
            )
          )}
        </div>
      )
    }
    if (slot === 'great') return null
    return (
      <button
        type="button"
        data-slot={slot}
        className={`blank${filled ? ' filled' : ''}${landed === slot ? ' landed' : ''}${selected && !filled ? ' ready' : ''}${overSlot === slot && !filled ? ' over' : ''}`}
        onClick={() => tapSlot(slot)}
        aria-label={filled ? filled : `${SHEET_SLOTS.find((s) => s.slot === slot)?.label} 빈칸`}
      >
        {filled ? pieceLabel(slot) : <span className="blank-q">?</span>}
        {landed === slot && <Sparkles />}
      </button>
    )
  }

  return (
    <>
      <ScreenTitle
        speech={writing ? '소개서를 써요. 빈칸에 직접 써요.' : '소개서를 채워요. 조각을 끌어서 빈칸에 넣어요. 조각을 누르고 빈칸을 눌러도 돼요.'}
      >
        소개서를 채워요
      </ScreenTitle>

      <div className="sheet">
        <div className="sheet-kicker">우리나라를 빛낸 인물</div>
        <div className="sheet-row sheet-name">
          <span className="sheet-label">이름</span>
          {renderBlank('who')}
        </div>
        <div className="sheet-row">
          <span className="sheet-label">생년월일</span>
          <span className="sheet-fixed">{person.birth}</span>
        </div>
        {(['whenWhere', 'job', 'deed'] as QuizSlot[]).map((slot) => (
          <div key={slot} className="sheet-row">
            <span className="sheet-label">{SHEET_SLOTS.find((s) => s.slot === slot)?.label}</span>
            {renderBlank(slot)}
          </div>
        ))}
        <div className="sheet-row sheet-great">
          <span className="sheet-label">내가 생각하는 멋진 점</span>
          {writing ? (
            renderBlank('great')
          ) : (
            <div className="great-choices">
              {person.greatChoices.map((g) => (
                <div key={g} className="choice-wrap">
                  <button
                    type="button"
                    className={answers.great === g ? 'great-choice on' : 'great-choice'}
                    onClick={() => {
                      setText('great', g)
                      say(g)
                    }}
                    aria-pressed={answers.great === g}
                  >
                    {answers.great === g ? '' : ''}
                    {g}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {message && (
        <div className="hint-box" role="status">
          <span aria-hidden></span> {message}
        </div>
      )}

      {!writing && (
        <div className="tray" aria-label="조각 상자">
          {tray.filter((s) => !answers[s]).length === 0 ? (
            <span className="tray-empty">조각을 다 넣었어요!</span>
          ) : (
            tray
              .filter((s) => !answers[s])
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`piece${selected === s ? ' selected' : ''}${ghost?.id === s ? ' lifting' : ''}`}
                  {...bind(s)}
                >
                  {pieceLabel(s)}
                </button>
              ))
          )}
        </div>
      )}

      {ghost && (
        <div className="piece ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden>
          {pieceLabel(ghost.id as QuizSlot)}
        </div>
      )}

      <button type="button" className="next-btn" disabled={!allDone} onClick={() => onDone(answers)}>
        {allDone ? '다 채웠어요' : '빈칸을 모두 채워요'}
      </button>
    </>
  )
}
