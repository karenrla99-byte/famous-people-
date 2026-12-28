import type { Person, QuizItem } from '../data/types'

const grams = (s: string) => {
  const out = new Set<string>()
  for (const w of s.replace(/[^가-힣0-9 ]/g, ' ').split(/\s+/)) for (let i = 0; i + 2 <= w.length; i++) out.add(w.slice(i, i + 2))
  return out
}
/** 어느 문장에나 나오는 말 */
const COMMON = grams('우리 우리나라 나라를 나라의 했어요 었어요 이에요 예요 해요 어요 아요 사람 사람들')

/** 낱말만으로 찾기 어려운 짝 (문장이 그대로 있을 때만 쓴다) */
const PAIRS: Record<string, string> = {
  'yi-sun-sin/great': '적은 배로도 많은 적을 이겼어요.',
  'son-heung-min/deed': '골을 많이 넣어서 상을 받았어요.',
}

/** 문제와 가장 가까운 이야기 문장. matched=false 면 맞는 문장이 없어서 첫 장을 보여 준다 */
export function storyHint(person: Person, q: QuizItem): { page: number; matched: boolean } {
  if (q.slot === 'who') return { page: 0, matched: true }
  const pair = person.story.indexOf(PAIRS[`${person.id}/${q.slot}`] ?? '')
  if (pair >= 0) return { page: pair, matched: true }
  const name = grams(person.name)
  const strong = grams(q.answer.replace(/\(.*?\)/g, ' '))
  const weak = q.slot === 'whenWhere' ? new Set<string>() : grams(`${q.pieceText} ${q.hint}`)
  let best = 0
  let top = 0
  person.story.forEach((line, i) => {
    let score = 0
    for (const g of grams(line)) if (!name.has(g) && !COMMON.has(g)) score += strong.has(g) ? 10 : weak.has(g) ? 1 : 0
    if (score > top) {
      top = score
      best = i
    }
  })
  return { page: best, matched: top > 0 }
}
