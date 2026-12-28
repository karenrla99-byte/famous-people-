import { Pic } from '../../components/Pic'
import { useEffect, useState } from 'react'
import type { ArtName } from '../../components/Art'
import { BackButton, Progress } from '../../components/common'
import type { HelpLevel, Person, PhotoCandidate } from '../../data/types'
import { useArtwork } from '../../lib/artwork'
import { idbDelete, idbGet, idbPut } from '../../lib/db'
import { usePhotoCandidates } from '../../lib/photos'
import { DEFAULT_DECOR, type SheetDecor } from '../../lib/sheets'
import { stopSpeaking } from '../../lib/speech'
import { DecorateStep } from './DecorateStep'
import { DoneStep } from './DoneStep'
import { FillStep } from './FillStep'
import { MakerStep } from './MakerStep'
import { PhotoStep } from './PhotoStep'
import { PuzzleStep } from './PuzzleStep'
import { followToRender } from './render'
import { QuizStep } from './QuizStep'
import { StoryStep } from './StoryStep'
import type { FollowResult, SheetAnswers } from './types'

type Step = 'story' | 'quiz' | 'fill' | 'puzzle' | 'photo' | 'decorate' | 'maker' | 'done'

const STEP_INFO: Record<Step, { emoji: string; label: string; art: ArtName }> = {
  story: { emoji: '', label: '이야기', art: 'follow' },
  quiz: { emoji: '', label: '문제', art: 'quiz' },
  fill: { emoji: '', label: '소개서', art: 'sheet' },
  puzzle: { emoji: '', label: '퍼즐', art: 'help-low' },
  photo: { emoji: '', label: '사진', art: 'camera' },
  decorate: { emoji: '', label: '꾸미기', art: 'art' },
  maker: { emoji: '', label: '만든 이', art: 'help-high' },
  done: { emoji: '', label: '완성', art: 'trophy' },
}

/** 임시 저장 (IndexedDB 'drafts', 키 = 인물 id) */
interface Draft {
  level: HelpLevel
  step: Step
  pieces: number
  answers: SheetAnswers
  photo: PhotoCandidate | null
  maker: string
  puzzleDone: boolean
  decor: SheetDecor
  savedAt: number
}

interface Props {
  person: Person
  level: HelpLevel
  /** 인물 고르기로 돌아가기 */
  onExit: () => void
  onHome: () => void
}

/** 수준 1 '따라가요' 흐름 */
export function FollowFlow({ person, level, onExit, onHome }: Props) {
  // 대표 그림이 없는 인물은 퍼즐 단계를 건너뛴다 (선생님이 올린 그림 또는 데이터의 그림)
  const artwork = useArtwork(person)
  const steps: Step[] = ['story', 'quiz', 'fill', ...(artwork ? (['puzzle'] as Step[]) : []), 'photo', 'decorate', 'maker', 'done']
  const [step, setStep] = useState<Step>('story')
  const [pieces, setPieces] = useState(0)
  const [answers, setAnswers] = useState<SheetAnswers>({})
  const [photo, setPhoto] = useState<PhotoCandidate | null>(null)
  const [maker, setMaker] = useState('')
  const [puzzleDone, setPuzzleDone] = useState(false)
  const [decor, setDecor] = useState<SheetDecor>(DEFAULT_DECOR)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [draftChecked, setDraftChecked] = useState(false)
  const candidates = usePhotoCandidates(person)

  // 사진 보관함 사진은 주소가 매번 새로 만들어지므로, 이어 하기 때 지금 주소로 바꿔 준다
  useEffect(() => {
    if (!candidates || !photo?.libraryId) return
    const now = candidates.find((c) => c.libraryId === photo.libraryId)
    if (!now) setPhoto(null)
    else if (now.file !== photo.file) setPhoto(now)
  }, [candidates, photo])

  // 지난번에 하던 것 불러오기
  useEffect(() => {
    idbGet<Draft>('drafts', person.id)
      .then((d) => {
        if (d && d.level === level && d.step !== 'story' && d.step !== 'done') setDraft(d)
      })
      .catch(() => undefined)
      .finally(() => setDraftChecked(true))
  }, [person.id, level])

  // 단계가 바뀔 때마다 임시 저장
  useEffect(() => {
    if (!draftChecked || draft || step === 'story' || step === 'done') return
    const d: Draft = { level, step, pieces, answers, photo, maker, puzzleDone, decor, savedAt: Date.now() }
    idbPut('drafts', person.id, d).catch(() => undefined)
  }, [draftChecked, draft, step, level, pieces, answers, photo, maker, puzzleDone, decor, person.id])

  const resume = (d: Draft) => {
    setPieces(d.pieces)
    setAnswers(d.answers)
    setPhoto(d.photo)
    setMaker(d.maker)
    setPuzzleDone(d.puzzleDone)
    setDecor(d.decor ?? DEFAULT_DECOR)
    setStep(d.step === 'puzzle' && artwork === null ? 'photo' : d.step)
    setDraft(null)
  }
  const discard = () => {
    idbDelete('drafts', person.id).catch(() => undefined)
    setDraft(null)
  }

  const idx = steps.indexOf(step)
  const goTo = (s: Step) => {
    stopSpeaking()
    setStep(s)
    window.scrollTo(0, 0)
  }
  const next = () => goTo(steps[Math.min(idx + 1, steps.length - 1)])
  const back = () => (idx === 0 ? onExit() : goTo(steps[idx - 1]))

  const result: FollowResult = { person, level, answers, pieces, photo, maker, puzzleDone, artwork: artwork ?? null }

  let body
  switch (step) {
    case 'story':
      body = <StoryStep person={person} onNext={next} />
      break
    case 'quiz':
      body = (
        <QuizStep
          person={person}
          onDone={(n) => {
            setPieces(n)
            next()
          }}
        />
      )
      break
    case 'fill':
      body = (
        <FillStep
          person={person}
          level={level}
          initial={answers}
          onDone={(a) => {
            setAnswers(a)
            next()
          }}
        />
      )
      break
    case 'puzzle':
      body = artwork ? (
        <PuzzleStep
          person={person}
          level={level}
          artwork={artwork}
          onDone={() => {
            setPuzzleDone(true)
            next()
          }}
        />
      ) : null
      break
    case 'photo':
      body = (
        <PhotoStep
          person={person}
          candidates={candidates}
          onDone={(p) => {
            setPhoto(p)
            next()
          }}
        />
      )
      break
    case 'decorate':
      body = (
        <DecorateStep
          render={followToRender({ ...result, maker: maker || '○○○' }, decor)}
          decor={decor}
          onChange={setDecor}
          onDone={next}
        />
      )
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
      body = (
        <DoneStep
          data={followToRender(result, decor)}
          personId={person.id}
          level={level}
          pieces={pieces}
          onSaved={() => idbDelete('drafts', person.id).catch(() => undefined)}
          onAgain={onExit}
          onHome={onHome}
        />
      )
      break
  }

  return (
    <div className="screen follow">
      <div className="follow-top">
        {step !== 'done' && <BackButton onClick={back} label={idx === 0 ? '인물 고르기' : '뒤로'} />}
        <Progress index={idx} total={steps.length} label={STEP_INFO[step].label} art={STEP_INFO[step].art} />
      </div>
      {body}

      {draft && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="이어서 할까요?">
          <div className="modal resume-modal">
            <div className="resume-emoji" aria-hidden>
              <Pic e={person.emoji} />
            </div>
            <h2>지난번에 하던 {person.name} 소개서가 있어요</h2>
            <p className="pin-message">
              {STEP_INFO[draft.step].emoji} {STEP_INFO[draft.step].label} 단계까지 했어요. 이어서 할까요?
            </p>
            <div className="btn-pair">
              <button type="button" className="next-btn" onClick={() => resume(draft)}>
                이어서 하기
              </button>
              <button type="button" className="sub-btn" onClick={discard}>
                처음부터
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
