import { useMemo, useState } from 'react'
import type { ArtName } from '../../components/Art'
import { BackButton, Progress } from '../../components/common'
import { Icon } from '../../components/Icon'
import type { Topic } from '../../data/levels'
import { ERAS, PLACES, TOPIC_WORDS, type EraId, type PlaceId } from '../../data/searchWords'
import type { GroupId, HelpLevel, Person } from '../../data/types'
import { useArtwork } from '../../lib/artwork'
import { usePeople } from '../../lib/people'
import { useSettings } from '../../lib/settings'
import { SELF_CHECKS, sourceLine, sourceMissing, type SourceEntry, type WriteFields } from '../../lib/searchMake'
import { DEFAULT_DECOR, type CheckMark, type SheetDecor, type SheetRender } from '../../lib/sheets'
import { stopSpeaking } from '../../lib/speech'
import type { CommonsPhoto, WikiArticle } from '../../lib/wiki'
import { PracticeStep } from './PracticeStep'
import { DecorateStep } from '../follow/DecorateStep'
import { DoneStep } from '../follow/DoneStep'
import { MakerStep } from '../follow/MakerStep'
import { PhotoGetStep, RealStep, SelfCheckStep, SourceStep, VerifyStep, WriteStep, type GotPhoto } from './SearchMake'
import { CheckStep, NameStep, NarrowStep, WordsStep } from './SearchSteps'

type Step =
  | 'narrow'
  | 'words'
  | 'check'
  | 'name'
  | 'practice'
  | 'real'
  | 'photo'
  | 'verify'
  | 'source'
  | 'write'
  | 'self'
  | 'decorate'
  | 'maker'
  | 'done'
const ALL_STEPS: Step[] = ['narrow', 'words', 'check', 'name', 'practice', 'real', 'photo', 'verify', 'source', 'write', 'self', 'decorate', 'maker', 'done']
const STEP_INFO: Record<Step, { emoji: string; label: string; art: ArtName }> = {
  narrow: { emoji: '', label: '좁히기', art: 'search' },
  words: { emoji: '', label: '검색어', art: 'help-mid' },
  check: { emoji: '', label: '점검', art: 'check' },
  name: { emoji: '', label: '이름', art: 'who' },
  practice: { emoji: '', label: '연습 검색', art: 'search' },
  real: { emoji: '', label: '진짜 검색', art: 'link' },
  photo: { emoji: '', label: '사진', art: 'camera' },
  verify: { emoji: '', label: '확인', art: 'check' },
  source: { emoji: '', label: '출처', art: 'copyright' },
  write: { emoji: '', label: '쓰기', art: 'help-high' },
  self: { emoji: '', label: '점검표', art: 'check' },
  decorate: { emoji: '', label: '꾸미기', art: 'art' },
  maker: { emoji: '', label: '만든 이', art: 'help-high' },
  done: { emoji: '', label: '완성', art: 'trophy' },
}
const PHASES: { label: string; steps: Step[] }[] = [
  { label: '찾기', steps: ['narrow', 'words', 'check', 'name', 'practice', 'real'] },
  { label: '확인·쓰기', steps: ['photo', 'verify', 'source', 'write', 'self'] },
  { label: '꾸미기', steps: ['decorate', 'maker', 'done'] },
]

/** 주제 → 소개서 분야 */
const TOPIC_GROUP: Record<string, GroupId> = {
  defend: 'defend',
  sport: 'athlete',
  art: 'artist',
  music: 'musician',
  writing: 'writer',
  invent: 'shine',
  gangneung: 'gangneung',
}

/** 대표 그림을 찾을 인물이 없을 때 */
const NO_PERSON = { id: '__none__', name: '' } as Person

const EMPTY_FIELDS: WriteFields = { name: '', birth: '', birthPlace: '', job: '', deed: '', great: '' }

/** [도와주세요] → 선생님을 불러요 */
function HelpButton() {
  const { say } = useSettings()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="help-call-btn"
        onClick={() => {
          setOpen(true)
          say('선생님, 도와주세요!')
        }}
      >
        <Icon name="help" />
        도와주세요
      </button>
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal help-call" role="alertdialog" aria-label="선생님을 불러요" onClick={(e) => e.stopPropagation()}>
            <div className="help-call-emoji" aria-hidden>
              
            </div>
            <div className="help-call-text">선생님을 불러요!</div>
            <p>손을 들고 기다려요. 선생님이 곧 와요.</p>
            <button type="button" className="next-btn" onClick={() => setOpen(false)}>
              괜찮아요, 다시 해 볼게요
            </button>
          </div>
        </div>
      )}
    </>
  )
}

interface Props {
  topic: Topic
  level: HelpLevel
  onExit: () => void
  onHome: () => void
}

/** 수준 2 '찾아봐요': 찾기(7단계) → 확인·쓰기·꾸미기(8단계) */
export function SearchFlow({ topic, level, onExit, onHome }: Props) {
  const { settings } = useSettings()
  const { people } = usePeople()
  const topicWords = TOPIC_WORDS[topic.id]
  const [step, setStep] = useState<Step>('narrow')
  const [era, setEra] = useState<EraId | null>(null)
  const [place, setPlace] = useState<PlaceId | null>(null)
  const [words, setWords] = useState<string[]>([])
  const [name, setName] = useState('')
  const [article, setArticle] = useState<WikiArticle | null>(null)
  const [photo, setPhoto] = useState<CommonsPhoto | null>(null)
  const [got, setGot] = useState<GotPhoto | null>(null)
  const [sources, setSources] = useState<SourceEntry[]>([])
  const [fields, setFields] = useState<WriteFields>(EMPTY_FIELDS)
  const [marks, setMarks] = useState<(CheckMark | null)[]>(SELF_CHECKS.map(() => null))
  const [back, setBack] = useState<'art' | 'found'>('found')
  const [decor, setDecor] = useState<SheetDecor>(DEFAULT_DECOR)
  const [maker, setMaker] = useState('')

  const extra = useMemo(
    () => [PLACES.find((p) => p.id === place)?.word ?? '', ERAS.find((e) => e.id === era)?.word ?? ''].filter(Boolean),
    [era, place],
  )
  const query1 = words.join(' ')
  const nameCore = words.find((w) => topicWords.core.includes(w)) ?? topicWords.core[0]
  const query2 = name.trim() ? `${name.trim()} ${nameCore}` : ''
  const queries = [query1, query2].filter(Boolean)

  // 앱에 있는 인물이면 대표 그림을 뒷장으로 고를 수 있다
  const who = (fields.name || name).trim()
  const matched = useMemo(() => people.find((p) => p.name === who), [people, who])
  const art = useArtwork(matched ?? NO_PERSON)

  const steps = useMemo(() => ALL_STEPS.filter((s) => s !== 'real' || settings.realSearch), [settings.realSearch])
  const idx = steps.indexOf(step)
  const goTo = (s: Step) => {
    stopSpeaking()
    if (s === 'source') setSources((prev) => syncSources(prev, article, got))
    if (s === 'write' && !fields.name.trim()) setFields((f) => ({ ...f, name: name.trim() || article?.title || '' }))
    setStep(s)
    window.scrollTo(0, 0)
  }
  const next = () => goTo(steps[Math.min(idx + 1, steps.length - 1)])
  const back_ = () => (idx === 0 ? onExit() : goTo(steps[idx - 1]))

  if (!topicWords) return null

  const photoSrc = sources.find((e) => e.kind === '사진')
  const render: SheetRender = {
    ...fields,
    name: fields.name.trim(),
    maker: maker || '○○○',
    emoji: matched?.emoji ?? topic.emoji,
    groups: matched?.groups ?? [TOPIC_GROUP[topic.id] ?? 'shine'],
    photoUrl: got?.url,
    photoCredit: got && photoSrc ? sourceLine(photoSrc) : undefined,
    artworkUrl: art?.url,
    lineArtUrl: art?.lineArtUrl,
    caption: art?.caption,
    found: {
      queries,
      sources: sources.map((e) => ({ kind: e.kind, line: sourceLine(e) })),
      checks: SELF_CHECKS.map((label, i) => ({ label, mark: marks[i] ?? 'next' })),
    },
    back: art && back === 'art' ? 'art' : 'found',
    decor,
  }

  let body
  switch (step) {
    case 'narrow':
      body = (
        <NarrowStep
          topic={topic}
          era={era}
          place={place}
          onChange={(e, p) => {
            setEra(e)
            setPlace(p)
          }}
          onNext={next}
        />
      )
      break
    case 'words':
      body = <WordsStep level={level} topicWords={topicWords} extra={extra} words={words} onChange={setWords} onNext={next} />
      break
    case 'check':
      body = <CheckStep level={level} topicWords={topicWords} extra={extra} words={words} onChange={setWords} onBack={() => goTo('words')} onNext={next} />
      break
    case 'name':
      body = <NameStep level={level} topicWords={topicWords} name={name} onChange={setName} onNext={next} />
      break
    case 'practice':
      body = (
        <PracticeStep
          key={queries.join('|')}
          queries={queries}
          showPhotos={settings.practicePhotos}
          article={article}
          photo={photo}
          onArticle={setArticle}
          onPhoto={setPhoto}
          onNext={next}
        />
      )
      break
    case 'real':
      body = <RealStep queries={queries} safe={settings.safeSearch} onNext={next} />
      break
    case 'photo':
      body = <PhotoGetStep who={name.trim() || article?.title || ''} practicePhoto={photo} photo={got} onPhoto={setGot} onNext={next} />
      break
    case 'verify':
      body = <VerifyStep onRetry={() => goTo(settings.realSearch ? 'real' : 'practice')} onNext={next} />
      break
    case 'source':
      body = <SourceStep level={level} entries={sources} onChange={setSources} onNext={next} />
      break
    case 'write':
      body = <WriteStep level={level} article={article} fields={fields} onChange={setFields} onNext={next} />
      break
    case 'self':
      body = <SelfCheckStep marks={marks} onChange={setMarks} artBack={art ? { value: back, onChange: setBack } : null} onNext={next} />
      break
    case 'decorate':
      body = <DecorateStep render={render} decor={decor} onChange={setDecor} onDone={next} />
      break
    case 'maker':
      body = (
        <MakerStep
          initial={maker}
          onDone={(m) => {
            setMaker(m)
            next()
          }}
        />
      )
      break
    case 'done':
      if (sourceMissing(sources).length) {
        // 출처 없이 완성할 수 없다
        body = (
          <>
            <p className="hint-box">출처를 다 채워야 소개서를 만들 수 있어요.</p>
            <button type="button" className="next-btn" onClick={() => goTo('source')}>
              출처 쓰러 가기
            </button>
          </>
        )
        break
      }
      body = (
        <DoneStep
          data={render}
          personId={matched?.id ?? `search-${topic.id}`}
          level={level}
          onSaved={() => {}}
          onAgain={onExit}
          againLabel="다른 사람 찾기"
          onHome={onHome}
        />
      )
      break
  }

  const phase = PHASES.find((p) => p.steps.includes(step)) ?? PHASES[0]
  const phaseSteps = phase.steps.filter((s) => steps.includes(s))
  const pi = phaseSteps.indexOf(step)

  return (
    <div className="screen follow search">
      <div className="follow-top">
        <BackButton onClick={back_} label={idx === 0 ? '주제 고르기' : '뒤로'} />
        <Progress index={pi} total={phaseSteps.length} label={`${phase.label} · ${STEP_INFO[step].label}`} art={STEP_INFO[step].art} />
        <HelpButton />
      </div>
      {body}
    </div>
  )
}

/** 출처 칸: 쓴 것은 두고, 글·사진 칸을 맞춘다 */
function syncSources(prev: SourceEntry[], article: WikiArticle | null, got: GotPhoto | null): SourceEntry[] {
  const blank = (kind: SourceEntry['kind'], known?: SourceEntry['known']): SourceEntry => {
    const old = prev.find((e) => e.kind === kind)
    return old ? { ...old, known } : { kind, site: '', author: '', url: '', known }
  }
  const out = [blank('글', article ? { site: '한국어 위키백과', author: '위키백과 사용자들', url: article.url } : undefined)]
  if (got) {
    const c = got.commons
    out.push(blank('사진', c ? { site: '위키미디어 공용', author: c.author, url: c.page } : undefined))
  }
  return out
}
