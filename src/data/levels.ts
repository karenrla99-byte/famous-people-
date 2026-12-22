import type { HelpLevel } from './types'

export const HELP_LEVELS: { id: HelpLevel; emoji: string; label: string; sub: string; color: 'pink' | 'yellow' | 'green' }[] = [
  { id: 'low', emoji: '🧩', label: '많이 도와줘요', sub: '그림 조각을 끌어 넣어요', color: 'pink' },
  { id: 'mid', emoji: '🔤', label: '조금 도와줘요', sub: '글자 조각을 끌어 넣어요', color: 'yellow' },
  { id: 'high', emoji: '✏️', label: '혼자 해요', sub: '직접 써요', color: 'green' },
]

export interface Topic {
  id: string
  emoji: string
  label: string
}

/** 수준 2: "~한 사람 찾아볼래요" 큰 카드 */
export const TOPICS: Topic[] = [
  { id: 'defend', emoji: '🛡️', label: '나라를 지킨 사람' },
  { id: 'sport', emoji: '🏅', label: '운동을 잘하는 사람' },
  { id: 'art', emoji: '🎨', label: '그림을 그린 사람' },
  { id: 'music', emoji: '🎵', label: '음악을 하는 사람' },
  { id: 'writing', emoji: '✍️', label: '글을 쓴 사람' },
  { id: 'invent', emoji: '💡', label: '새로운 것을 만든 사람' },
  { id: 'gangneung', emoji: '🌊', label: '강릉의 위인' },
]

