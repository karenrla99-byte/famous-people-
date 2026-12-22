import { useMemo, useRef, useState, type ReactNode } from 'react'
import { BackButton } from '../../components/common'
import { GROUPS } from '../../data/people'
import type { GroupId, Person } from '../../data/types'
import { savePerson, usePeople } from '../../lib/people'
import {
  blankForm,
  CHOICE_COUNT,
  fillDefaults,
  fromForm,
  QUIZ_SLOTS,
  toForm,
  validate,
  warnings,
  type PersonForm,
  type QuizForm,
} from '../../lib/personForm'
import { canSpeak, speak, stopSpeaking } from '../../lib/speech'

const EMOJIS = ['⭐', '⚓', '👑', '📜', '🛡️', '🇰🇷', '✍️', '📚', '🎨', '🎵', '🎹', '🎻', '🎤', '⚽', '⛸️', '🏊', '⛷️', '🏅', '🔬', '🌸']

function Field({ label, need, note, children }: { label: string; need?: boolean; note?: string; children: ReactNode }) {
  return (
    <label className="pe-field">
      <span className="pe-label">
        {label}
        {need && <span className="pe-need"> *</span>}
      </span>
      {children}
      {note && <span className="set-note">{note}</span>}
    </label>
  )
}

interface Props {
  /** 고칠 인물 (없으면 새 인물) */
  person?: Person
  newId: string
  onSaved: (p: Person) => void
  onCancel: () => void
}

/** 인물 추가·수정 (쉬운 글, 문제 5개, 멋진 점 보기, 참고 출처) */
export function PersonEditor({ person, newId, onSaved, onCancel }: Props) {
  const { people } = usePeople()
  const initial = useMemo(() => (person ? toForm(person) : blankForm(newId)), [person, newId])
  const [f, setF] = useState<PersonForm>(initial)
  const [tried, setTried] = useState(false)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const errRef = useRef<HTMLDivElement>(null)

  const errs = validate(f)
  const warns = warnings(f)
  const dirty = JSON.stringify(f) !== JSON.stringify(initial)
  const storyCount = f.story.split('\n').filter((x) => x.trim()).length

  const set = <K extends keyof PersonForm>(k: K, v: PersonForm[K]) => setF((x) => ({ ...x, [k]: v }))
  const setQ = (i: number, patch: Partial<QuizForm>) =>
    setF((x) => ({ ...x, quiz: x.quiz.map((q, j) => (j === i ? { ...q, ...patch } : q)) }))
  const toggleGroup = (g: GroupId) => set('groups', f.groups.includes(g) ? f.groups.filter((x) => x !== g) : [...f.groups, g])

  const cancel = () => {
    if (dirty && !window.confirm('저장하지 않은 내용이 있어요. 저장하지 않고 나갈까요?')) return
    stopSpeaking()
    onCancel()
  }

  const save = async () => {
    setTried(true)
    if (errs.length) {
      setMsg('')
      requestAnimationFrame(() => errRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      return
    }
    setSaving(true)
    try {
      const p = fromForm(f)
      await savePerson(p)
      onSaved(p)
    } catch {
      setMsg('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
    } finally {
      setSaving(false)
    }
  }

  const otherNames = people.filter((p) => p.id !== f.id).map((p) => p.name)
  const title = person ? `${person.name} 고치기` : '새 인물 넣기'

  return (
    <div className="screen settings person-editor">
      <BackButton onClick={cancel} label="취소" />
      <h1>{title}</h1>
      <p className="set-note">
        날짜·기록 같은 사실은 확인한 것만 적어요. 확인 전이면 "TODO: 확인 필요"라고 적고 아래 <b>확인 필요</b>를 켜 두세요. 고친
        내용은 이 브라우저에 저장되고 백업 파일에 함께 들어가요. <span className="pe-need">*</span> 는 꼭 채울 칸이에요.
      </p>

      <section>
        <h2>1. 기본 정보</h2>
        <div className="pe-grid">
          <Field label="이름" need>
            <input className="text-input" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="예: 유관순" />
          </Field>
          <Field label="그림 글자 (사진·그림이 없을 때 보여요)" need>
            <div className="pe-emoji-row">
              <input className="text-input pe-emoji" value={f.emoji} onChange={(e) => set('emoji', e.target.value)} aria-label="그림 글자" />
              {EMOJIS.map((e) => (
                <button key={e} type="button" className={f.emoji === e ? 'pe-emoji-btn on' : 'pe-emoji-btn'} onClick={() => set('emoji', e)}>
                  {e}
                </button>
              ))}
            </div>
          </Field>
          <Field label="생년월일" need>
            <input className="text-input" value={f.birth} onChange={(e) => set('birth', e.target.value)} placeholder="예: 1902년 12월 16일" />
          </Field>
          <Field label="태어난 곳" need>
            <input className="text-input" value={f.birthPlace} onChange={(e) => set('birthPlace', e.target.value)} />
          </Field>
          <Field label="직업" need>
            <input className="text-input" value={f.job} onChange={(e) => set('job', e.target.value)} />
          </Field>
          <Field label="한 줄 소개 (인물 고르기 카드에 보여요)" need>
            <input className="text-input" value={f.oneLine} onChange={(e) => set('oneLine', e.target.value)} placeholder="예: 나라를 위해 만세를 부른 학생이에요." />
          </Field>
        </div>
        <div className="pe-field">
          <span className="pe-label">묶음 (여러 개 고를 수 있어요)</span>
          <div className="chip-row pe-left">
            {GROUPS.map((g) => (
              <button key={g.id} type="button" className={f.groups.includes(g.id) ? 'chip on' : 'chip'} onClick={() => toggleGroup(g.id)} aria-pressed={f.groups.includes(g.id)}>
                {g.emoji} {g.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2>2. 쉬운 글 (4~6문장)</h2>
        <Field label="한 줄에 한 문장씩 적어요" need note={`지금 ${storyCount}문장`}>
          <textarea className="text-area" rows={7} value={f.story} onChange={(e) => set('story', e.target.value)} />
        </Field>
        {canSpeak() && storyCount > 0 && (
          <button type="button" className="small-btn" onClick={() => speak(f.story.split('\n').join(' '))}>
            들어 보기
          </button>
        )}
      </section>

      <section>
        <h2>3. 문제 5개 (순서 = 소개서 칸 순서)</h2>
        <p className="set-note">
          맞히면 퍼즐 조각을 얻고, <b>조각 글</b>은 소개서 빈칸에 들어가요. 틀리면 <b>힌트</b>를 보여 줘요. 보기는 학생 화면에서 섞여
          나와요.
        </p>
        <div>
          <button type="button" className="small-btn" onClick={() => setF(fillDefaults(f, otherNames))}>
            기본 정보로 빈칸 채우기
          </button>
          <span className="set-note"> 비어 있는 칸만 채워요. 틀린 보기·한 일·멋진 점은 직접 적어 주세요.</span>
        </div>
        {f.quiz.map((q, i) => (
          <fieldset key={q.slot} className="pe-quiz">
            <legend>
              {QUIZ_SLOTS[i].title} <span className="set-note">→ {QUIZ_SLOTS[i].sheet}</span>
            </legend>
            <Field label="문제" need>
              <input className="text-input" value={q.question} onChange={(e) => setQ(i, { question: e.target.value })} />
            </Field>
            <div className="pe-field">
              <span className="pe-label">
                보기 (정답에 ⭕ 표시)<span className="pe-need"> *</span>
              </span>
              {Array.from({ length: CHOICE_COUNT }, (_, c) => (
                <div key={c} className="pe-choice">
                  <button
                    type="button"
                    className={q.answerIdx === c ? 'pe-answer on' : 'pe-answer'}
                    onClick={() => setQ(i, { answerIdx: c })}
                    aria-pressed={q.answerIdx === c}
                    aria-label={`보기 ${c + 1} 정답으로`}
                  >
                    {q.answerIdx === c ? '⭕' : '○'}
                  </button>
                  <input
                    className="text-input"
                    value={q.choices[c] ?? ''}
                    onChange={(e) => setQ(i, { choices: q.choices.map((x, k) => (k === c ? e.target.value : x)) })}
                    aria-label={`${QUIZ_SLOTS[i].title} 보기 ${c + 1}`}
                    placeholder={`보기 ${c + 1}`}
                  />
                </div>
              ))}
            </div>
            <Field label="힌트 (틀렸을 때)" need>
              <input className="text-input" value={q.hint} onChange={(e) => setQ(i, { hint: e.target.value })} />
            </Field>
            <div className="pe-piece">
              <Field label="조각 글 (소개서에 들어갈 글)" need>
                <input className="text-input" value={q.pieceText} onChange={(e) => setQ(i, { pieceText: e.target.value })} />
              </Field>
              <Field label="조각 그림">
                <input className="text-input pe-emoji" value={q.pieceEmoji} onChange={(e) => setQ(i, { pieceEmoji: e.target.value })} aria-label={`${QUIZ_SLOTS[i].title} 조각 그림`} />
              </Field>
            </div>
          </fieldset>
        ))}
      </section>

      <section>
        <h2>4. 멋진 점 보기 (하·중 단계에서 골라요)</h2>
        <Field label="한 줄에 하나씩 (두 개 이상)" need>
          <textarea className="text-area" rows={4} value={f.greatChoices} onChange={(e) => set('greatChoices', e.target.value)} />
        </Field>
      </section>

      <section>
        <h2>5. 참고 출처 · 확인</h2>
        <Field label="참고한 곳 (한 줄에 하나: 책·사이트 이름, 주소)">
          <textarea className="text-area" rows={3} value={f.references} onChange={(e) => set('references', e.target.value)} />
        </Field>
        <button type="button" className={f.needsCheck ? 'small-btn on' : 'small-btn'} onClick={() => set('needsCheck', !f.needsCheck)} aria-pressed={f.needsCheck}>
          {f.needsCheck ? '✓' : ''} 아직 사실 확인이 필요해요 (설정에 "확인 필요" 표시)
        </button>
      </section>

      {tried && errs.length > 0 && (
        <div className="form-errors" ref={errRef} role="alert">
          <b>아직 채우지 않은 칸이 있어요 ({errs.length}개)</b>
          <ul>
            {errs.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {warns.length > 0 && (
        <div className="form-warns">
          {warns.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
      )}
      {msg && <p className="warn">{msg}</p>}

      <div className="pe-actions">
        <button type="button" className="next-btn" onClick={() => void save()} disabled={saving}>
          저장하기
        </button>
        <button type="button" className="sub-btn" onClick={cancel}>
          취소
        </button>
      </div>
    </div>
  )
}
