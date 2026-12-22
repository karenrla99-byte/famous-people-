/**
 * 검색어 점검 신호등 🔴🟡🟢 — 틀렸다고 하지 않고 "이렇게 고쳐 볼까요?"로 알려 준다.
 */
import { isJunkWord, type TopicWords } from '../data/searchWords'
import { josa } from './josa'

export type Light = 'red' | 'yellow' | 'green'

export interface Advice {
  /** 읽어 줄 말 */
  text: string
  /** 빼 볼 낱말 */
  remove?: string
  /** 넣어 볼 낱말 */
  add?: string[]
}

export interface SignalResult {
  light: Light
  title: string
  advice: Advice[]
}

export const LIGHT_INFO: Record<Light, { emoji: string; label: string }> = {
  red: { emoji: '🔴', label: '빨간불' },
  yellow: { emoji: '🟡', label: '노란불' },
  green: { emoji: '🟢', label: '초록불' },
}

/** 문장처럼 끝나는 말 (낱말이 아니라 질문·부탁) */
function isSentence(w: string) {
  return /[?？!]$/.test(w) || /(요|줘|까)$/.test(w)
}

export function checkQuery(words: string[], core: string[], extraWanted: string[] = []): SignalResult {
  const ws = words.map((w) => w.trim()).filter(Boolean)
  if (ws.length === 0) return { light: 'red', title: '아직 낱말이 없어요', advice: [{ text: '검색어에 넣을 낱말을 골라 볼까요?', add: core.slice(0, 2) }] }

  const advice: Advice[] = []
  let light: Light = 'green'
  const down = (l: Light) => {
    if (l === 'red' || (l === 'yellow' && light === 'green')) light = l
  }

  for (const w of ws) {
    if (isJunkWord(w) || isSentence(w)) {
      down('red')
      advice.push({ text: `"${w}"${josa(w, '은', '는')} 검색어에 필요 없어요. 빼 볼까요?`, remove: w })
    }
  }
  const dup = ws.find((w, i) => ws.indexOf(w) !== i)
  if (dup) {
    down('yellow')
    advice.push({ text: `"${dup}"${josa(dup, '이', '가')} 두 번 들어 있어요. 하나만 남겨요.`, remove: dup })
  }
  const good = ws.filter((w) => !isJunkWord(w) && !isSentence(w))
  if (!good.some((w) => core.some((c) => w.includes(c) || c.includes(w)))) {
    down('yellow')
    advice.push({ text: `찾는 사람을 알려 주는 낱말을 넣어 볼까요? 예: ${core.slice(0, 2).join(', ')}`, add: core.slice(0, 3) })
  }
  const missingExtra = extraWanted.filter((x) => x && !good.includes(x))
  if (missingExtra.length) {
    down('yellow')
    advice.push({ text: `앞에서 고른 "${missingExtra.join(', ')}"도 넣으면 더 잘 찾아요.`, add: missingExtra })
  }
  if (good.length === 1 && advice.length === 0) {
    down('yellow')
    advice.push({ text: '낱말이 하나뿐이에요. 하나 더 넣어 볼까요?', add: [...extraWanted.filter(Boolean), ...core].filter((x) => !ws.includes(x)).slice(0, 3) })
  }
  if (good.length > 5) {
    down('yellow')
    advice.push({ text: '낱말이 너무 많아요. 중요한 낱말만 남겨 볼까요?' })
  }

  const title = light === 'green' ? '좋은 검색어예요!' : light === 'yellow' ? '조금만 고치면 좋아요' : '고쳐 볼까요?'
  return { light, title, advice }
}

/** 본보기: 이 주제의 좋은 검색어 (앞에서 고른 낱말을 넣고, 고른 것이 없으면 '한국') */
export const goodExample = (tw: TopicWords, extra: string[]): string[] => [...tw.example, ...(extra.length ? extra : ['한국'])]
/** 본보기: 고칠 검색어 */
export const badExample = (tw: TopicWords): string[] => ['알려 줘', ...tw.example]

/**
 * 초록불이 되도록 고친 검색어. 학생이 쓴 좋은 낱말은 그대로 두고, 필요 없는 말은 빼고 모자란 낱말만 넣는다.
 */
export function suggestQuery(words: string[], tw: TopicWords, extra: string[]): string[] {
  const good = [...new Set(words.map((w) => w.trim()).filter((w) => w && !isJunkWord(w) && !isSentence(w)))]
  const isCore = (w: string) => tw.core.some((c) => w.includes(c) || c.includes(w))
  if (!good.some(isCore)) good.unshift(tw.example[0])
  for (const x of extra) if (!good.includes(x)) good.push(x)
  if (good.length === 1) good.push(goodExample(tw, extra).find((w) => !good.includes(w)) ?? tw.core[0])
  if (good.length <= 5) return good
  // 너무 많으면: 사람을 알려 주는 낱말 하나 + 앞에서 고른 낱말을 먼저 남기고 나머지는 쓴 순서대로
  const must = new Set([good.find(isCore), ...extra])
  let room = 5 - must.size
  return good.filter((w) => must.has(w) || room-- > 0)
}
