import type { ResolvedArtwork } from '../../lib/artwork'
import type { HelpLevel, Person, PhotoCandidate, QuizSlot } from '../../data/types'

/** 소개서에 들어갈 칸 (순서 = 퀴즈 순서) */
export const SHEET_SLOTS: { slot: QuizSlot; label: string; speech: string }[] = [
  { slot: 'who', label: '이름', speech: '이름' },
  { slot: 'whenWhere', label: '태어난 곳', speech: '태어난 곳' },
  { slot: 'job', label: '직업', speech: '직업. 무슨 일을 했나요?' },
  { slot: 'deed', label: '이 인물이 한 일', speech: '이 인물이 한 일' },
  { slot: 'great', label: '내가 생각하는 멋진 점', speech: '내가 생각하는 멋진 점' },
]

export type SheetAnswers = Partial<Record<QuizSlot, string>>

export interface FollowResult {
  person: Person
  level: HelpLevel
  answers: SheetAnswers
  /** 문제를 맞혀 얻은 퍼즐 조각 수 (0~5) */
  pieces: number
  photo: PhotoCandidate | null
  maker: string
  /** 대표 그림 퍼즐을 완성했는지 */
  puzzleDone: boolean
  /** 뒷장에 쓸 대표 그림 */
  artwork: ResolvedArtwork | null
}
