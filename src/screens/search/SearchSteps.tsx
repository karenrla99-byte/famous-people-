import { Pic } from '../../components/Pic'
import { useMemo, useState } from 'react'
import { BigButton, ScreenTitle, SpeakButton } from '../../components/common'
import { VoiceTextInput } from '../../components/VoiceTextInput'
import type { Topic } from '../../data/levels'
import { ERAS, EXTRA_EMOJI, JUNK_WORDS, PLACES, type EraId, type PlaceId, type TopicWords } from '../../data/searchWords'
import type { HelpLevel } from '../../data/types'
import { useSettings } from '../../lib/settings'
import { shuffle } from '../../lib/shuffle'
import { badExample, checkQuery, goodExample, LIGHT_INFO, suggestQuery, type SignalResult } from '../../lib/signal'

/* ---------- ① 좁히기 ---------- */

export function NarrowStep({
  topic,
  era,
  place,
  onChange,
  onNext,
}: {
  topic: Topic
  era: EraId | null
  place: PlaceId | null
  onChange: (era: EraId | null, place: PlaceId | null) => void
  onNext: () => void
}) {
  return (
    <>
      <ScreenTitle speech={`${topic.label}을 찾아요. 더 좁혀 볼까요? 언제 사람인지, 어디 사람인지 골라요.`}>
        <span aria-hidden><Pic e={topic.emoji} /></span> {topic.label} — 더 좁혀 볼까요?
      </ScreenTitle>
      <h2 className="narrow-q">언제 사람이에요?</h2>
      <div className="btn-row">
        {ERAS.map((e) => (
          <BigButton key={e.id} emoji={e.emoji} label={e.label} color="blue" selected={era === e.id} onClick={() => onChange(e.id, place)} />
        ))}
      </div>
      <h2 className="narrow-q">어디 사람이에요?</h2>
      <div className="btn-row">
        {PLACES.map((p) => (
          <BigButton key={p.id} emoji={p.emoji} label={p.label} color="yellow" selected={place === p.id} onClick={() => onChange(era, p.id)} />
        ))}
      </div>
      <button type="button" className="next-btn" disabled={!era || !place} onClick={onNext}>
        검색어 만들러 가기
      </button>
    </>
  )
}

/* ---------- 검색어 막대 ---------- */

export function QueryBar({ words, onRemove, light }: { words: string[]; onRemove?: (w: string) => void; light?: SignalResult['light'] }) {
  return (
    <div className="query-bar" aria-label="내 검색어">
      <span className="query-icon" aria-hidden>
        
      </span>
      {words.length === 0 && <span className="query-empty">아직 낱말이 없어요</span>}
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="query-block">
          {w}
          {onRemove && (
            <button type="button" className="query-x" onClick={() => onRemove(w)} aria-label={`${w} 빼기`}>
              ×
            </button>
          )}
        </span>
      ))}
      {light && (
        <span className={`query-light light-dot ${light}`} title={LIGHT_INFO[light].label} role="img" aria-label={LIGHT_INFO[light].label} />
      )}
    </div>
  )
}

/* ---------- 보고 쓰는 본보기 ---------- */

function WordBlocks({ words }: { words: string[] }) {
  return (
    <span className="word-blocks">
      {words.map((w) => (
        <span key={w} className="query-block">
          {w}
        </span>
      ))}
    </span>
  )
}

/** 낱말 보기판: 누르지 않고 보고 쓴다 */
function WordBoard({ words, emojiOf }: { words: string[]; emojiOf: (w: string) => string }) {
  return (
    <section className="word-board">
      <div className="word-board-head">
        <h2>이런 낱말을 보고 써요</h2>
        <SpeakButton text={`이런 낱말을 보고 써요. ${words.join(', ')}.`} />
      </div>
      <ul className="word-board-list">
        {words.map((w) => (
          <li key={w}>
            <span aria-hidden><Pic e={emojiOf(w)} /></span>
            {w}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 본보기 검색어: 좋은 예와 고칠 예를 신호등과 함께 */
function Examples({ topicWords, extra }: { topicWords: TopicWords; extra: string[] }) {
  const rows = [goodExample(topicWords, extra), badExample(topicWords)].map((words) => ({ words, light: checkQuery(words, topicWords.core, extra).light }))
  return (
    <section className="word-board">
      <div className="word-board-head">
        <h2>본보기 검색어</h2>
        <SpeakButton text={`본보기 검색어. ${rows.map((r) => `${r.words.join(', ')}. ${LIGHT_INFO[r.light].label}.`).join(' ')}`} />
      </div>
      <ul className="examples">
        {rows.map((r) => (
          <li key={r.light}>
            <span className="example-light">
              <span className={`light-dot ${r.light}`} aria-hidden />
              {LIGHT_INFO[r.light].label}
            </span>
            <WordBlocks words={r.words} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- ② 낱말 뽑기 → 블록 조립 ---------- */

/** 도움 단계별 낱말 카드: 하 = 많이(쓸 낱말 모두 + 빼야 할 낱말 2개), 중 = 보통(일부 + 4개), 상 = 없음(직접 쓰기) */
function wordCards(level: HelpLevel, tw: TopicWords, extra: string[]): string[] {
  if (level === 'high') return []
  const good = level === 'low' ? [...extra, ...tw.core] : [...extra, ...tw.core.slice(0, 2)]
  const junk = shuffle(JUNK_WORDS).slice(0, level === 'low' ? 2 : 4)
  return shuffle([...new Set([...good, ...junk])])
}

export function WordsStep({
  level,
  topicWords,
  extra,
  words,
  onChange,
  onNext,
}: {
  level: HelpLevel
  topicWords: TopicWords
  /** 좁히기에서 고른 낱말 (한국, 조선 등) */
  extra: string[]
  words: string[]
  onChange: (w: string[]) => void
  onNext: () => void
}) {
  const { say } = useSettings()
  const cards = useMemo(() => wordCards(level, topicWords, extra), [level, topicWords, extra])
  const [typed, setTyped] = useState('')
  const sig = checkQuery(words, topicWords.core, extra)

  const add = (w: string) => {
    if (words.includes(w)) return
    onChange([...words, w])
    say(w)
  }
  const addTyped = () => {
    const parts = typed
      .split(/\s+/)
      .map((x) => x.trim())
      .filter(Boolean)
    if (!parts.length) return
    onChange([...words, ...parts.filter((p) => !words.includes(p))])
    setTyped('')
  }
  const emojiOf = (w: string) => topicWords.emoji[w] ?? EXTRA_EMOJI[w] ?? ''

  return (
    <>
      <ScreenTitle
        speech={level === 'high' ? '검색어에 넣을 낱말을 직접 써요. 아래 낱말을 보고 써도 돼요.' : '검색어에 넣을 낱말을 골라요. 필요한 낱말만 골라요.'}
      >
        검색어 만들기
      </ScreenTitle>
      <p className="step-note">
        {level === 'high' ? '문장 말고 낱말로 써요. 띄어 쓰면 낱말이 나뉘어요.' : '필요한 낱말만 눌러서 넣어요. 잘못 넣었으면 × 를 눌러 빼요.'}
      </p>
      <QueryBar words={words} onRemove={(w) => onChange(words.filter((x) => x !== w))} light={words.length ? sig.light : undefined} />

      {cards.length > 0 && (
        <div className="word-cards">
          {cards.map((w) => (
            <div key={w} className="choice-wrap">
              <button type="button" className={words.includes(w) ? 'word-card used' : 'word-card'} disabled={words.includes(w)} onClick={() => add(w)}>
                {level === 'low' && (
                  <span className="word-emoji" aria-hidden>
                    <Pic e={emojiOf(w)} />
                  </span>
                )}
                {w}
              </button>
            </div>
          ))}
        </div>
      )}

      {level !== 'low' && (
        <div className="word-type">
          <VoiceTextInput label="낱말 직접 쓰기" value={typed} onChange={setTyped} placeholder={`예: ${goodExample(topicWords, extra).join(' ')}`} maxLength={40} />
          <button type="button" className="sub-btn" onClick={addTyped} disabled={!typed.trim()}>
            넣기
          </button>
        </div>
      )}

      {level === 'high' && <WordBoard words={[...new Set([...topicWords.core, ...extra])]} emojiOf={emojiOf} />}
      <Examples topicWords={topicWords} extra={extra} />

      <button type="button" className="next-btn" disabled={words.length === 0} onClick={onNext}>
        신호등으로 점검하기
      </button>
    </>
  )
}

/* ---------- ③ 점검 신호등 ---------- */

export function TrafficLight({ light }: { light: SignalResult['light'] }) {
  return (
    <div className="traffic" role="img" aria-label={LIGHT_INFO[light].label}>
      {(['red', 'yellow', 'green'] as const).map((l) => (
        <span key={l} className={l === light ? `tl ${l} on` : `tl ${l}`} />
      ))}
    </div>
  )
}

export function CheckStep({
  level,
  topicWords,
  extra,
  words,
  onChange,
  onBack,
  onNext,
}: {
  level: HelpLevel
  topicWords: TopicWords
  extra: string[]
  words: string[]
  onChange: (w: string[]) => void
  onBack: () => void
  onNext: () => void
}) {
  const sig = checkQuery(words, topicWords.core, extra)
  const better = sig.light === 'green' ? null : suggestQuery(words, topicWords, extra)
  const speech = `${LIGHT_INFO[sig.light].label}. ${sig.title} ${sig.advice.map((a) => a.text).join(' ')}${better ? ` 이렇게 바꿔 봐요. ${better.join(', ')}.` : ''}`

  return (
    <>
      <ScreenTitle speech={speech}>검색어 점검</ScreenTitle>
      <QueryBar words={words} onRemove={level === 'high' ? undefined : (w) => onChange(words.filter((x) => x !== w))} />
      <div className={`signal-box ${sig.light}`} role="status">
        <TrafficLight light={sig.light} />
        <div className="signal-body">
          <div className="signal-title">
            <span className={`light-dot ${sig.light}`} aria-hidden /> {sig.title}
          </div>
          {sig.advice.map((a) => (
            <div key={a.text} className="signal-advice">
              <span>{a.text}</span>
              <SpeakButton text={a.text} />
              {/* 하·중: 한 번에 고치는 버튼 / 상: 글로만 알려 줌 */}
              {level !== 'high' && a.remove && (
                <button type="button" className="small-btn" onClick={() => onChange(words.filter((x, i) => x !== a.remove || words.indexOf(x) !== i))}>
                  "{a.remove}" 빼기
                </button>
              )}
              {level !== 'high' &&
                a.add?.map((w) => (
                  <button key={w} type="button" className="small-btn" onClick={() => onChange([...words, w])}>
                    + {w}
                  </button>
                ))}
            </div>
          ))}
          {better && (
            <div className="suggest">
              이렇게 바꿔 봐요 →
              <WordBlocks words={better} />
              <button type="button" className="next-btn" onClick={() => onChange(better)}>
                이대로 바꾸기
              </button>
            </div>
          )}
          {sig.light === 'green' && <div className="signal-advice">이 검색어로 찾아볼 수 있어요.</div>}
        </div>
      </div>
      <div className="btn-pair">
        <button type="button" className="sub-btn" onClick={onBack}>
          낱말 고치기
        </button>
        {sig.light !== 'red' && (
          <button type="button" className="next-btn" onClick={onNext}>
            {sig.light === 'green' ? '다음' : '이대로 해 볼래요'}
          </button>
        )}
      </div>
    </>
  )
}

/* ---------- ④ 이름을 알면 2번째 검색어 ---------- */

export function NameStep({
  level,
  topicWords,
  name,
  onChange,
  onNext,
}: {
  level: HelpLevel
  topicWords: TopicWords
  name: string
  onChange: (name: string) => void
  onNext: () => void
}) {
  const [knows, setKnows] = useState<boolean | null>(name ? true : null)
  const shown = level === 'low' ? topicWords.names : level === 'mid' ? topicWords.names.slice(0, 3) : []

  return (
    <>
      <ScreenTitle speech="찾고 싶은 사람 이름을 알아요?">찾고 싶은 사람 이름을 알아요?</ScreenTitle>
      <div className="btn-row">
        <BigButton label="네, 알아요" color="green" selected={knows === true} onClick={() => setKnows(true)} />
        <BigButton
         
          label="아직 몰라요"
          color="blue"
          selected={knows === false}
          onClick={() => {
            setKnows(false)
            onChange('')
          }}
        />
      </div>
      {knows && (
        <div className="name-box">
          {shown.length > 0 && (
            <div className="chip-row">
              {shown.map((n) => (
                <button key={n} type="button" className={name === n ? 'chip on' : 'chip'} onClick={() => onChange(n)} aria-pressed={name === n}>
                  {n}
                </button>
              ))}
            </div>
          )}
          {level !== 'low' && <VoiceTextInput label="이름 쓰기" value={name} onChange={(v) => onChange(v.trim() ? v : '')} placeholder="이름을 써요" maxLength={20} />}
        </div>
      )}
      <button type="button" className="next-btn" disabled={knows === null || (knows && !name.trim())} onClick={onNext}>
        연습 검색 하러 가기
      </button>
    </>
  )
}
