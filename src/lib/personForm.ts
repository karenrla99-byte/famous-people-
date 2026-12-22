/**
 * 인물 편집 양식 ↔ Person 데이터.
 * 사실(날짜·기록)은 선생님이 확인해서 적는다 — 앱이 지어내지 않는다.
 */
import type { GroupId, Person, QuizItem, QuizSlot } from '../data/types'
import { josa } from './josa'

export const QUIZ_SLOTS: { slot: QuizSlot; title: string; sheet: string }[] = [
  { slot: 'who', title: '① 누구?', sheet: '이름 칸' },
  { slot: 'whenWhere', title: '② 언제·어디서?', sheet: '태어난 곳 칸' },
  { slot: 'job', title: '③ 무슨 일?', sheet: '직업 칸' },
  { slot: 'deed', title: '④ 한 일', sheet: '이 인물이 한 일 칸' },
  { slot: 'great', title: '⑤ 멋진 점', sheet: '멋진 점 칸 (상 단계 힌트)' },
]

export const CHOICE_COUNT = 3

export interface QuizForm {
  slot: QuizSlot
  question: string
  choices: string[]
  /** 정답 보기 번호 (-1 = 아직 안 고름) */
  answerIdx: number
  hint: string
  pieceText: string
  pieceEmoji: string
}

export interface PersonForm {
  id: string
  name: string
  emoji: string
  groups: GroupId[]
  birth: string
  birthPlace: string
  job: string
  oneLine: string
  /** 한 줄에 한 문장 */
  story: string
  quiz: QuizForm[]
  /** 한 줄에 하나 */
  greatChoices: string
  /** 한 줄에 하나 */
  references: string
  needsCheck: boolean
  /** 편집기에서 바꾸지 않는 값은 그대로 둔다 */
  keep: Pick<Person, 'artwork' | 'photos'>
}

const lines = (s: string) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)

function quizForm(slot: QuizSlot, q?: QuizItem): QuizForm {
  const choices = [...(q?.choices ?? [])]
  while (choices.length < CHOICE_COUNT) choices.push('')
  return {
    slot,
    question: q?.question ?? '',
    choices,
    answerIdx: q ? choices.indexOf(q.answer) : -1,
    hint: q?.hint ?? '',
    pieceText: q?.pieceText ?? '',
    pieceEmoji: q?.pieceEmoji ?? '',
  }
}

export function toForm(p: Person): PersonForm {
  return {
    id: p.id,
    name: p.name,
    emoji: p.emoji,
    groups: [...p.groups],
    birth: p.birth,
    birthPlace: p.birthPlace,
    job: p.job,
    oneLine: p.oneLine,
    story: p.story.join('\n'),
    quiz: QUIZ_SLOTS.map(({ slot }) => quizForm(slot, p.quiz.find((q) => q.slot === slot))),
    greatChoices: p.greatChoices.join('\n'),
    references: p.references.join('\n'),
    needsCheck: p.needsCheck,
    keep: { artwork: p.artwork, photos: p.photos },
  }
}

export function blankForm(id: string): PersonForm {
  return {
    id,
    name: '',
    emoji: '⭐',
    groups: [],
    birth: '',
    birthPlace: '',
    job: '',
    oneLine: '',
    story: '',
    quiz: QUIZ_SLOTS.map(({ slot }) => quizForm(slot)),
    greatChoices: '',
    references: '',
    needsCheck: false,
    keep: { photos: [] },
  }
}

export function fromForm(f: PersonForm): Person {
  return {
    id: f.id,
    name: f.name.trim(),
    emoji: f.emoji.trim() || '⭐',
    groups: f.groups,
    birth: f.birth.trim(),
    birthPlace: f.birthPlace.trim(),
    job: f.job.trim(),
    oneLine: f.oneLine.trim(),
    story: lines(f.story),
    quiz: f.quiz.map((q) => {
      const answer = q.choices[q.answerIdx]?.trim() ?? ''
      return {
        slot: q.slot,
        question: q.question.trim(),
        choices: q.choices.map((c) => c.trim()).filter(Boolean),
        answer,
        hint: q.hint.trim(),
        pieceText: q.pieceText.trim(),
        pieceEmoji: q.pieceEmoji.trim(),
      }
    }),
    greatChoices: lines(f.greatChoices),
    references: lines(f.references),
    needsCheck: f.needsCheck,
    ...f.keep,
  }
}

/** 저장하기 전에 꼭 채워야 할 것 (빠진 것 목록, 비면 저장 가능) */
export function validate(f: PersonForm): string[] {
  const errs: string[] = []
  if (!f.name.trim()) errs.push('이름을 적어 주세요.')
  if (!f.birth.trim()) errs.push('생년월일을 적어 주세요. (확인 전이면 "TODO: 확인 필요")')
  if (!f.birthPlace.trim()) errs.push('태어난 곳을 적어 주세요.')
  if (!f.job.trim()) errs.push('직업을 적어 주세요.')
  if (!f.oneLine.trim()) errs.push('한 줄 소개를 적어 주세요.')
  if (lines(f.story).length === 0) errs.push('쉬운 글을 한 문장 이상 적어 주세요.')
  f.quiz.forEach((q, i) => {
    const t = QUIZ_SLOTS[i].title
    if (!q.question.trim()) errs.push(`${t} 문제를 적어 주세요.`)
    if (q.choices.filter((c) => c.trim()).length < 2) errs.push(`${t} 보기를 두 개 이상 적어 주세요.`)
    if (q.answerIdx < 0 || !q.choices[q.answerIdx]?.trim()) errs.push(`${t} 정답 보기를 골라 주세요.`)
    if (!q.hint.trim()) errs.push(`${t} 힌트를 적어 주세요. (틀렸을 때 보여 줘요)`)
    if (!q.pieceText.trim()) errs.push(`${t} 조각 글(소개서에 들어갈 글)을 적어 주세요.`)
  })
  if (lines(f.greatChoices).length < 2) errs.push('멋진 점 보기를 두 개 이상 적어 주세요. (하·중 단계에서 골라요)')
  return errs
}

/** 지켜도 되지만 알려 줄 것 */
export function warnings(f: PersonForm): string[] {
  const w: string[] = []
  const n = lines(f.story).length
  if (n > 0 && (n < 4 || n > 6)) w.push(`쉬운 글이 ${n}문장이에요. 4~6문장을 권해요.`)
  const dup = f.quiz.filter((q) => new Set(q.choices.map((c) => c.trim()).filter(Boolean)).size !== q.choices.map((c) => c.trim()).filter(Boolean).length)
  if (dup.length) w.push('같은 보기가 두 번 들어간 문제가 있어요.')
  return w
}

/**
 * 기본 정보로 비어 있는 문제 칸만 채운다 (이미 적은 것은 바꾸지 않음).
 * 틀린 보기·한 일·멋진 점은 선생님이 적어야 한다.
 */
export function fillDefaults(f: PersonForm, otherNames: string[]): PersonForm {
  const name = f.name.trim() || '이 사람'
  const eun = josa(name, '은', '는')
  const ga = josa(name, '이', '가')
  const set = (q: QuizForm, patch: Partial<QuizForm>): QuizForm => {
    const out = { ...q, choices: [...q.choices] }
    if (!out.question.trim() && patch.question) out.question = patch.question
    if (!out.hint.trim() && patch.hint) out.hint = patch.hint
    if (!out.pieceText.trim() && patch.pieceText) out.pieceText = patch.pieceText
    if (!out.pieceEmoji.trim() && patch.pieceEmoji) out.pieceEmoji = patch.pieceEmoji
    if (patch.choices) {
      // 아직 없는 보기만 빈칸에 넣는다 (patch.choices[0] = 정답)
      for (const c of patch.choices) {
        if (!c || out.choices.some((x) => x.trim() === c)) continue
        const empty = out.choices.findIndex((x) => !x.trim())
        if (empty >= 0) out.choices[empty] = c
      }
    }
    if (out.answerIdx < 0 && patch.choices?.[0]) out.answerIdx = out.choices.findIndex((x) => x.trim() === patch.choices![0])
    return out
  }
  const others = otherNames.filter((n) => n && n !== f.name.trim()).slice(0, CHOICE_COUNT - 1)
  const quiz = f.quiz.map((q) => {
    switch (q.slot) {
      case 'who':
        return set(q, {
          question: '이 사람의 이름은 무엇일까요?',
          choices: f.name.trim() ? [f.name.trim(), ...others] : others,
          hint: f.oneLine.trim(),
          pieceText: f.name.trim(),
          pieceEmoji: f.emoji.trim(),
        })
      case 'whenWhere':
        return set(q, {
          question: `${name}${eun} 어디에서 태어났을까요?`,
          choices: f.birthPlace.trim() ? [f.birthPlace.trim()] : [],
          pieceText: f.birthPlace.trim(),
          pieceEmoji: '🏠',
        })
      case 'job':
        return set(q, {
          question: `${name}${eun} 무슨 일을 했을까요?`,
          choices: f.job.trim() ? [f.job.trim()] : [],
          pieceText: f.job.trim(),
          pieceEmoji: '💼',
        })
      case 'deed':
        return set(q, { question: `${name}${ga} 한 일은 무엇일까요?`, pieceEmoji: '⭐' })
      case 'great':
        return set(q, { question: `${name}의 멋진 점은 무엇일까요?`, pieceEmoji: '💖' })
    }
  })
  return { ...f, quiz }
}
