import { GROUPS } from './people'
import type { GroupId, HelpLevel, Person } from './types'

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
  { id: 'gangneung', emoji: '🌊', label: '강릉을 빛낸 위인' },
]


/** 찾아봐요 주제 → 소개서에 적히는 묶음 */
export const TOPIC_GROUP: Record<string, GroupId> = {
  defend: 'shine',
  sport: 'athlete',
  art: 'artist',
  music: 'artist',
  writing: 'artist',
  invent: 'shine',
  gangneung: 'gangneung',
}

/** 따라가요 주제 = 인물 묶음 그대로 */
const PEOPLE_TOPICS: Topic[] = GROUPS.map((g) => ({ id: g.id, emoji: g.emoji, label: g.name }))
/** 묶음을 고르지 않은 인물도 고를 수 있게 */
const OTHER: Topic = { id: 'other', emoji: '⭐', label: '그 밖의 인물' }

export function peopleOfTopic(people: Person[], topic: Topic): Person[] {
  if (topic.id === OTHER.id) return people.filter((p) => p.groups.length === 0)
  return people.filter((p) => p.groups.some((g) => g === topic.id))
}

/** 보이는 인물이 있는 주제만 */
export const topicsWithPeople = (people: Person[]): Topic[] => [...PEOPLE_TOPICS, OTHER].filter((t) => peopleOfTopic(people, t).length > 0)
