/**
 * 수준 2 뒷부분 (8단계): ④ 진짜 검색 → 사진 가져오기·확인 질문 → ⑤ 3가지 확인
 * → ⑥ 출처 쓰기 → ⑦ 소개서 쓰기 → ⑧ 스스로 점검표
 */
import { useRef, useState } from 'react'
import { ScreenTitle, SpeakButton } from '../../components/common'
import { VoiceTextInput } from '../../components/VoiceTextInput'
import type { HelpLevel } from '../../data/types'
import { shrinkImage } from '../../lib/photos'
import { CHECK_MARKS, type CheckMark } from '../../lib/sheets'
import { useSettings } from '../../lib/settings'
import type { CommonsPhoto, WikiArticle } from '../../lib/wiki'
import {
  copiedFrom,
  googleUrl,
  naverUrl,
  SELF_CHECKS,
  SITE_CHIPS,
  SOURCE_FIELDS,
  sourceMissing,
  type SourceEntry,
  type WriteFields,
} from '../../lib/searchMake'

/* ---------- ④ 진짜 검색 ---------- */

export function RealStep({ queries, safe, onNext }: { queries: string[]; safe: boolean; onNext: () => void }) {
  const [qi, setQi] = useState(queries.length - 1)
  const q = queries[qi] ?? ''
  return (
    <>
      <ScreenTitle speech="진짜 검색. 구글이나 네이버에서 찾아봐요. 새 창이 열려요. 다 찾으면 이 화면으로 돌아와요.">진짜 검색</ScreenTitle>
      {queries.length > 1 && (
        <div className="chip-row">
          {queries.map((x, i) => (
            <button key={x} type="button" className={i === qi ? 'chip on' : 'chip'} onClick={() => setQi(i)} aria-pressed={i === qi}>
              검색어 {i + 1}: {x}
            </button>
          ))}
        </div>
      )}
      {queries.length === 1 && <div className="query-show">{q}</div>}

      <div className="real-rules">
        <b>약속</b>
        <div>우리 수업 안에서만 찾아요.</div>
        <div>사진은 [복사]해서 이 앱에 [붙여 넣어요].</div>
        <div>찾은 곳의 이름과 주소를 기억해요. 출처로 써요.</div>
        <SpeakButton text="약속. 우리 수업 안에서만 찾아요. 사진은 복사해서 이 앱에 붙여 넣어요. 찾은 곳의 이름과 주소를 기억해요." />
      </div>

      <div className="real-links">
        <div className="real-col">
          <h2>글 찾기</h2>
          <a className="real-link google" href={googleUrl(q, { safe })} target="_blank" rel="noopener noreferrer">
            구글에서 찾기
          </a>
          <a className="real-link naver" href={naverUrl(q)} target="_blank" rel="noopener noreferrer">
            네이버에서 찾기
          </a>
        </div>
        <div className="real-col">
          <h2>사진 찾기</h2>
          <a className="real-link google" href={googleUrl(q, { images: true, safe })} target="_blank" rel="noopener noreferrer">
            구글 이미지
          </a>
          <a className="real-link naver" href={naverUrl(q, { images: true })} target="_blank" rel="noopener noreferrer">
            네이버 이미지
          </a>
        </div>
      </div>
      <p className="step-note">새 창에서 열려요. 다 찾으면 이 창으로 돌아와요.</p>
      <button type="button" className="next-btn" onClick={onNext}>
        다 찾았어요
      </button>
    </>
  )
}

/* ---------- 사진 가져오기 + 확인 질문 ---------- */

export interface GotPhoto {
  url: string
  /** 붙여 넣은 사진이면 true (출처를 학생이 써야 함) */
  pasted: boolean
  commons?: CommonsPhoto
}

export function PhotoGetStep({
  who,
  practicePhoto,
  photo,
  onPhoto,
  onNext,
}: {
  who: string
  practicePhoto: CommonsPhoto | null
  photo: GotPhoto | null
  onPhoto: (p: GotPhoto | null) => void
  onNext: () => void
}) {
  const { say } = useSettings()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [hint, setHint] = useState(false)

  const take = async (file: Blob | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      setMsg('사진이 아니에요. 다시 해 볼까요?')
      return
    }
    try {
      const blob = await shrinkImage(file)
      onPhoto({ url: URL.createObjectURL(blob), pasted: true })
      setMsg('')
      setHint(false)
    } catch {
      setMsg('사진을 열 수 없어요. 다른 사진으로 해 볼까요?')
    }
  }

  if (photo) {
    const q = `이 사람이 ${who || '내가 찾는 사람'} 맞나요?`
    return (
      <>
        <ScreenTitle speech={`확인 질문. ${q}`}>확인 질문</ScreenTitle>
        <div className="confirm-card">
          <img src={photo.url} alt="가져온 사진" />
          <div className="confirm-q">{q}</div>
          {hint && (
            <p className="hint-box">
              사진 밑 설명이나 글에서 이름을 찾아봐요. 그래도 모르면 [도와주세요]를 눌러요.
            </p>
          )}
          <div className="btn-pair">
            <button type="button" className="next-btn" onClick={onNext}>
              네, 맞아요
            </button>
            <button
              type="button"
              className="sub-btn"
              onClick={() => {
                setHint(true)
                say('사진 밑 설명이나 글에서 이름을 찾아봐요. 그래도 모르면 도와주세요를 눌러요.')
              }}
            >
              잘 모르겠어요
            </button>
            <button
              type="button"
              className="sub-btn"
              onClick={() => {
                if (photo.pasted) URL.revokeObjectURL(photo.url)
                onPhoto(null)
                setHint(false)
              }}
            >
              다른 사진
            </button>
          </div>
        </div>
        <p className="no-publish">이 사진은 우리 수업(인쇄·전자칠판)에서만 써요. 인터넷에 올리지 않아요.</p>
      </>
    )
  }

  return (
    <>
      <ScreenTitle speech="사진 가져오기. 찾은 사진을 붙여 넣거나 파일로 골라요. 사진 없이 해도 돼요.">사진 가져오기</ScreenTitle>
      <div className="get-photo">
        {practicePhoto && (
          <button type="button" className="get-option" onClick={() => onPhoto({ url: practicePhoto.thumb, pasted: false, commons: practicePhoto })}>
            <img src={practicePhoto.thumb} alt="" />
            <span>연습 검색에서 고른 사진</span>
          </button>
        )}
        <div
          className="paste-zone get-option"
          tabIndex={0}
          role="button"
          aria-label="여기를 누르고 사진 붙여 넣기"
          data-testid="paste-zone"
          onPaste={(e) => {
            const item = [...e.clipboardData.items].find((i) => i.type.startsWith('image/'))
            if (item) {
              e.preventDefault()
              void take(item.getAsFile())
            } else setMsg('붙여 넣은 것에 사진이 없어요. 사진에서 [이미지 복사]를 눌러요.')
          }}
        >
          여기를 누르고 붙여 넣기 (Ctrl+V)
        </div>
        <button type="button" className="get-option" onClick={() => fileRef.current?.click()}>
          사진 파일 고르기
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          data-testid="search-photo-upload"
          onChange={(e) => {
            void take(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {msg && <p className="hint-box">{msg}</p>}
      <p className="no-publish">진짜 검색 사진은 우리 수업에서만 써요. 인터넷에 올리지 않아요.</p>
      <button type="button" className="sub-btn wide" onClick={onNext}>
        사진 없이 할래요
      </button>
    </>
  )
}

/* ---------- ⑤ 3가지 확인 ---------- */

const VERIFY: { q: string; sub: string; advice: string }[] = [
  { q: '내가 찾는 사람이 맞아요', sub: '이름, 하는 일이 맞나요?', advice: '이름을 넣어서 다시 찾아봐요.' },
  {
    q: '믿을 수 있는 곳이에요',
    sub: '백과사전, 박물관, 신문, 나라·기관 누리집',
    advice: '광고나 누가 쓴지 모르는 글은 조심해요. 백과사전이나 박물관 누리집에서 찾아봐요.',
  },
  { q: '출처를 알 수 있어요', sub: '사이트 이름, 만든 사람을 알 수 있나요?', advice: '사이트 이름과 만든 사람이 보이는 곳에서 찾아봐요.' },
]

export function VerifyStep({ onRetry, onNext }: { onRetry: () => void; onNext: () => void }) {
  const { say } = useSettings()
  const [ans, setAns] = useState<(boolean | null)[]>(VERIFY.map(() => null))
  const allYes = ans.every((a) => a === true)
  const firstNo = ans.findIndex((a) => a === false)
  return (
    <>
      <ScreenTitle speech={`3가지 확인. ${VERIFY.map((v, i) => `${i + 1}. ${v.q}?`).join(' ')}`}>3가지 확인</ScreenTitle>
      <div className="verify-list">
        {VERIFY.map((v, i) => (
          <div key={v.q} className={`verify-item ${ans[i] === true ? 'yes' : ans[i] === false ? 'no' : ''}`}>
            <div className="verify-q">
              <b>
                {i + 1}. {v.q}?
              </b>
              <span>{v.sub}</span>
            </div>
            <div className="verify-btns">
              {[true, false].map((yes) => (
                <button
                  key={String(yes)}
                  type="button"
                  className={ans[i] === yes ? 'chip on' : 'chip'}
                  aria-pressed={ans[i] === yes}
                  onClick={() => {
                    setAns((a) => a.map((x, j) => (j === i ? yes : x)))
                    if (!yes) say(v.advice)
                  }}
                >
                  {yes ? '네' : '아니요'}
                </button>
              ))}
            </div>
            {ans[i] === false && <p className="hint-box">{v.advice}</p>}
          </div>
        ))}
      </div>
      {firstNo >= 0 ? (
        <button type="button" className="next-btn" onClick={onRetry}>
          다시 찾기
        </button>
      ) : (
        <button type="button" className="next-btn" disabled={!allYes} onClick={onNext}>
          {allYes ? '다 확인했어요' : '3가지를 다 확인해요'}
        </button>
      )}
    </>
  )
}

/* ---------- ⑥ 출처 쓰기 ---------- */

export function SourceStep({
  level,
  entries,
  onChange,
  onNext,
}: {
  level: HelpLevel
  entries: SourceEntry[]
  onChange: (e: SourceEntry[]) => void
  onNext: () => void
}) {
  const [tried, setTried] = useState(false)
  const missing = sourceMissing(entries)
  const set = (i: number, key: 'site' | 'author' | 'url', v: string) => onChange(entries.map((e, j) => (j === i ? { ...e, [key]: v } : e)))

  return (
    <>
      <ScreenTitle speech="출처 쓰기. 어디에서 찾았는지 써요. 사이트 이름, 만든 사람, 주소를 다 써야 소개서를 만들 수 있어요.">
        출처 쓰기
      </ScreenTitle>
      <p className="step-note">사이트 이름 · 만든 사람 · 주소를 다 써야 소개서를 만들 수 있어요.</p>
      {entries.map((e, i) => (
        <div key={e.kind} className="source-card">
          <h2>{e.kind === '글' ? '글 출처' : '사진 출처'}</h2>
          {SOURCE_FIELDS.map((f) => {
            const empty = tried && !e[f.key].trim()
            const knownVal = e.known?.[f.key]
            const chips: string[] = []
            if (level !== 'high') {
              if (level === 'low' && knownVal) chips.push(knownVal)
              if (f.key === 'site') chips.push(...SITE_CHIPS.filter((s) => s !== knownVal))
              if (level === 'mid' && knownVal && f.key === 'site' && !chips.includes(knownVal)) chips.unshift(knownVal)
            }
            if (f.key === 'author') chips.push('알 수 없음')
            return (
              <div key={f.key} className={empty ? 'source-field empty' : 'source-field'}>
                <span className="pe-label">
                  {f.label}
                  <span className="pe-need"> *</span>
                </span>
                <VoiceTextInput label={`${e.kind} ${f.label}`} value={e[f.key]} onChange={(v) => set(i, f.key, v)} placeholder={f.placeholder} maxLength={f.key === 'url' ? 300 : 40} />
                {chips.length > 0 && (
                  <div className="chip-row small">
                    {[...new Set(chips)].map((c) => (
                      <button key={c} type="button" className={e[f.key] === c ? 'chip on' : 'chip'} onClick={() => set(i, f.key, c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                {f.key === 'url' && e.kind === '사진' && !knownVal && <span className="set-note">사진이 있던 곳의 주소창을 복사해서 붙여 넣어요.</span>}
                {empty && <span className="field-need">여기를 채워요</span>}
              </div>
            )
          })}
        </div>
      ))}
      {tried && missing.length > 0 && <p className="hint-box" role="alert">출처를 다 채워야 소개서를 만들 수 있어요. ({missing.join(', ')})</p>}
      <button
        type="button"
        className="next-btn"
        aria-disabled={missing.length > 0}
        onClick={() => {
          if (missing.length) setTried(true)
          else onNext()
        }}
      >
        {missing.length ? `출처를 다 채워요 (${missing.length}칸 남았어요)` : '다 썼어요'}
      </button>
    </>
  )
}

/* ---------- ⑦ 소개서 쓰기 ---------- */

const WRITE_FIELDS: { key: keyof WriteFields; label: string; need?: boolean; max: number; multi?: boolean }[] = [
  { key: 'name', label: '이름', need: true, max: 20 },
  { key: 'birth', label: '태어난 때', max: 30 },
  { key: 'birthPlace', label: '태어난 곳', max: 30 },
  { key: 'job', label: '하는 일', max: 30 },
  { key: 'deed', label: '한 일', need: true, max: 70, multi: true },
  { key: 'great', label: '멋진 점', need: true, max: 60, multi: true },
]

const STARTERS: Partial<Record<keyof WriteFields, string[]>> = {
  job: ['장군', '운동선수', '화가', '음악가', '작가', '과학자', '발명가'],
  deed: ['이 사람은 ', '을 만들었어요.', '을 지켰어요.', '에서 이겼어요.', '을 썼어요.'],
}
const GREAT_CHIPS = ['포기하지 않았어요.', '용기가 있어요.', '사람들을 도왔어요.', '열심히 노력했어요.', '새로운 것을 만들었어요.', '나라를 사랑했어요.']

export function WriteStep({
  level,
  article,
  fields,
  onChange,
  onNext,
}: {
  level: HelpLevel
  article: WikiArticle | null
  fields: WriteFields
  onChange: (f: WriteFields) => void
  onNext: () => void
}) {
  const [showText, setShowText] = useState(true)
  const missing = WRITE_FIELDS.filter((f) => f.need && !fields[f.key].trim())
  const extract = article?.extract ?? ''
  const copied = WRITE_FIELDS.filter((f) => f.multi && copiedFrom(fields[f.key], extract))
  const set = (key: keyof WriteFields, v: string) => onChange({ ...fields, [key]: v })

  return (
    <>
      <ScreenTitle speech="소개서 쓰기. 찾은 것을 내 말로 바꿔 써요. 이름, 한 일, 멋진 점은 꼭 써요.">소개서 쓰기</ScreenTitle>
      <div className={article ? 'write-wrap with-text' : 'write-wrap'}>
        {article && (
          <aside className="write-source">
            <div className="write-source-head">
              <b>찾은 글: {article.title}</b>
              <button type="button" className="small-btn" onClick={() => setShowText((s) => !s)}>
                {showText ? '접기' : '펼치기'}
              </button>
            </div>
            {showText && (
              <>
                <p>{extract.slice(0, 500)}{extract.length > 500 && '…'}</p>
                <SpeakButton text={extract.slice(0, 500)} />
              </>
            )}
            <div className="own-words">그대로 옮기지 말고, 내 말로 바꿔 써요.</div>
          </aside>
        )}
        <div className="write-fields">
          {WRITE_FIELDS.map((f) => {
            const chips = f.key === 'great' ? (level === 'high' ? [] : GREAT_CHIPS) : level === 'low' ? (STARTERS[f.key] ?? []) : []
            return (
              <div key={f.key} className="write-field">
                <span className="pe-label">
                  {f.label}
                  {f.need ? <span className="pe-need"> *</span> : <span className="set-note"> (몰라도 돼요)</span>}
                </span>
                <VoiceTextInput label={f.label} value={fields[f.key]} onChange={(v) => set(f.key, v)} maxLength={f.max} multiline={f.multi} />
                {chips.length > 0 && (
                  <div className="chip-row small">
                    {chips.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className="chip"
                        onClick={() => {
                          const cur = fields[f.key]
                          const nextVal = f.key === 'job' ? c : (cur + (cur && !cur.endsWith(' ') && !c.startsWith('을') && !c.startsWith('에') ? ' ' : '') + c).slice(0, f.max)
                          set(f.key, nextVal)
                        }}
                      >
                        ＋ {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {copied.length > 0 && (
        <p className="hint-box">{copied.map((f) => f.label).join(', ')}: 찾은 글을 그대로 옮긴 것 같아요. 내 말로 바꿔 써 볼까요?</p>
      )}
      <button type="button" className="next-btn" disabled={missing.length > 0} onClick={onNext}>
        {missing.length ? `${missing.map((f) => f.label).join(', ')}을 써요` : '다 썼어요'}
      </button>
    </>
  )
}

/* ---------- ⑧ 스스로 점검표 ---------- */

export function SelfCheckStep({
  marks,
  onChange,
  artBack,
  onNext,
}: {
  marks: (CheckMark | null)[]
  onChange: (m: (CheckMark | null)[]) => void
  /** 대표 그림이 있는 인물이면 뒷장을 고를 수 있다 */
  artBack: { value: 'art' | 'found'; onChange: (v: 'art' | 'found') => void } | null
  onNext: () => void
}) {
  const done = marks.every(Boolean)
  return (
    <>
      <ScreenTitle speech={`스스로 점검표. 잘했어요, 조금 했어요, 다음에 더 중에서 골라요. ${SELF_CHECKS.join('. ')}`}>스스로 점검표</ScreenTitle>
      <div className="self-table" role="table">
        {SELF_CHECKS.map((label, i) => (
          <div key={label} className="self-row" role="row">
            <div className="self-label" role="cell">
              {label}
            </div>
            <div className="self-marks" role="cell">
              {(Object.keys(CHECK_MARKS) as CheckMark[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={marks[i] === m ? 'mark-btn on' : 'mark-btn'}
                  aria-pressed={marks[i] === m}
                  aria-label={`${label}: ${CHECK_MARKS[m].label}`}
                  onClick={() => onChange(marks.map((x, j) => (j === i ? m : x)))}
                >
                  <span aria-hidden>{CHECK_MARKS[m].emoji}</span>
                  {CHECK_MARKS[m].label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {artBack && (
        <div className="back-choice">
          <b>뒷장에 무엇을 넣을까요?</b>
          <div className="chip-row">
            <button type="button" className={artBack.value === 'found' ? 'chip on' : 'chip'} onClick={() => artBack.onChange('found')} aria-pressed={artBack.value === 'found'}>
              내가 찾은 것
            </button>
            <button type="button" className={artBack.value === 'art' ? 'chip on' : 'chip'} onClick={() => artBack.onChange('art')} aria-pressed={artBack.value === 'art'}>
              대표 그림
            </button>
          </div>
        </div>
      )}
      <button type="button" className="next-btn" disabled={!done} onClick={onNext}>
        {done ? '다 했어요' : '5가지를 다 골라요'}
      </button>
    </>
  )
}
