import { builtinScene } from '../../data/pictures'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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
import { shrinkImage } from '../../lib/photos'
import { getScenes, saveScenes } from '../../lib/scenes'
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

/** 문장 하나 + 장면 그림 */
function SceneRow({ n, text, image, base, onText, onPasteLines, onImage, onRemove }: {
  n: number
  text: string
  image: Blob | null
  /** 앱에 들어 있는 그림 */
  base?: string
  onText: (v: string) => void
  onPasteLines: (rows: string[]) => void
  onImage: (b: Blob | null) => void
  onRemove?: () => void
}) {
  const file = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')
  const [bad, setBad] = useState(false)
  useEffect(() => {
    if (!image) {
      setUrl('')
      return
    }
    const u = URL.createObjectURL(image)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [image])
  const pick = async (f?: File) => {
    if (!f) return
    try {
      onImage(await shrinkImage(f))
      setBad(false)
    } catch {
      setBad(true)
    }
  }
  return (
    <li className="scene-row">
      <span className="scene-num">{n}</span>
      {(url || base) && <img className="scene-thumb" src={url || base} alt={`${n}번 문장 장면 그림`} />}
      <input
        className="text-input"
        value={text}
        onChange={(e) => onText(e.target.value)}
        onPaste={(e) => {
          const rows = e.clipboardData.getData('text').split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
          if (rows.length < 2) return
          e.preventDefault()
          onPasteLines(rows)
        }}
        aria-label={`쉬운 글 ${n}번 문장`}
      />
      <button type="button" className="small-btn" onClick={() => file.current?.click()}>
        {image || base ? '그림 바꾸기' : '그림 올리기'}
      </button>
      {image && (
        <button type="button" className="small-btn" onClick={() => onImage(null)}>
          그림 빼기
        </button>
      )}
      {onRemove && (
        <button type="button" className="small-btn danger" onClick={onRemove} aria-label={`${n}번 문장 지우기`}>
          지우기
        </button>
      )}
      {bad && <span className="warn">그림을 열 수 없어요. 다른 파일을 골라 주세요.</span>}
      <input
        ref={file}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        data-testid={`scene-upload-${n}`}
        onChange={(e) => {
          void pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </li>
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
  /** 문장마다 장면 그림 (story 의 줄 순서와 같다) */
  const [scenes, setScenes] = useState<(Blob | null)[]>([])
  const [scenesDirty, setScenesDirty] = useState(false)
  useEffect(() => {
    let alive = true
    void getScenes(initial.id).then((s) => alive && setScenes(s))
    return () => {
      alive = false
    }
  }, [initial.id])
  const errRef = useRef<HTMLDivElement>(null)

  const errs = validate(f)
  const warns = warnings(f)
  const formDirty = JSON.stringify(f) !== JSON.stringify(initial)
  const dirty = formDirty || scenesDirty
  const storyCount = f.story.split('\n').filter((x) => x.trim()).length

  const set = <K extends keyof PersonForm>(k: K, v: PersonForm[K]) => setF((x) => ({ ...x, [k]: v }))
  const setQ = (i: number, patch: Partial<QuizForm>) =>
    setF((x) => ({ ...x, quiz: x.quiz.map((q, j) => (j === i ? { ...q, ...patch } : q)) }))
  const storyRows = f.story.split('\n')
  /** 문장과 그림을 함께 바꾼다 (줄이 늘거나 줄어도 그림이 제 문장에 붙어 있게) */
  const editStory = (fn: (rows: { text: string; image: Blob | null }[]) => { text: string; image: Blob | null }[]) => {
    const rows = fn(storyRows.map((text, i) => ({ text, image: scenes[i] ?? null })))
    set('story', rows.map((r) => r.text).join('\n'))
    setScenes(rows.map((r) => r.image))
    if (rows.some((r) => r.image) || scenes.some(Boolean)) setScenesDirty(true)
  }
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
      // 빈 문장은 저장할 때 빠지므로 그림도 같이 뺀다
      if (scenesDirty) await saveScenes(p.id, storyRows.flatMap((t, i) => (t.trim() ? [scenes[i] ?? null] : [])))
      // 그림만 바꿨으면 앱에 들어 있는 인물을 '고친 인물'로 만들지 않는다
      if (formDirty || !person) await savePerson(p)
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
          <Field label="한 줄 소개 (첫 문제의 힌트로 써요)" need>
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
        <p className="set-note">
          한 칸에 한 문장씩 적어요. 학생 화면에서는 그림책처럼 한 장에 한 문장씩 나와요. 문장마다 직접 그린 장면 그림을 올리면 그
          그림이 크게 나오고, 없으면 앱에 있는 그림이 나와요. 실제 인물 사진은 쓰지 않아요. 지금 {storyCount}문장
        </p>
        <ol className="scene-rows">
          {storyRows.map((text, i) => (
            <SceneRow
              key={i}
              n={i + 1}
              text={text}
              image={scenes[i] ?? null}
              base={builtinScene(initial.id, text)}
              onText={(v) => editStory((r) => r.map((x, j) => (j === i ? { ...x, text: v } : x)))}
              onPasteLines={(ls) => editStory((r) => r.flatMap((x, j) => (j !== i ? [x] : [...(x.text.trim() ? [x] : []), ...ls.map((t) => ({ text: t, image: null }))])))}
              onImage={(b) => {
                editStory((r) => r.map((x, j) => (j === i ? { ...x, image: b } : x)))
                setScenesDirty(true)
              }}
              onRemove={storyRows.length > 1 ? () => editStory((r) => r.filter((_, j) => j !== i)) : undefined}
            />
          ))}
        </ol>
        <button type="button" className="small-btn" onClick={() => editStory((r) => [...r, { text: '', image: null }])}>
          ＋ 문장 넣기
        </button>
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
