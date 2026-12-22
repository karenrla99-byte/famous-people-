/** 수준 2 뒷부분에서 쓰는 도움 함수 (화면과 시험이 같이 씀) */

export function googleUrl(q: string, opts: { images?: boolean; safe?: boolean } = {}): string {
  let url = `https://www.google.com/search?q=${encodeURIComponent(q)}`
  if (opts.images) url += '&tbm=isch'
  if (opts.safe) url += '&safe=active'
  return url
}

export function naverUrl(q: string, opts: { images?: boolean } = {}): string {
  return `https://search.naver.com/search.naver?${opts.images ? 'where=image&' : ''}query=${encodeURIComponent(q)}`
}

export interface SourceEntry {
  kind: '글' | '사진'
  site: string
  author: string
  url: string
  /** 아는 값 (도움 단계에서 고를 수 있게) */
  known?: { site: string; author: string; url: string }
}

export const SOURCE_FIELDS: { key: 'site' | 'author' | 'url'; label: string; placeholder: string }[] = [
  { key: 'site', label: '사이트 이름', placeholder: '예) 한국어 위키백과' },
  { key: 'author', label: '만든 사람', placeholder: '모르면 "알 수 없음"' },
  { key: 'url', label: '주소', placeholder: 'https://...' },
]

export const SITE_CHIPS = ['한국어 위키백과', '위키미디어 공용', '국립중앙박물관', '어린이 백과사전', '신문 기사']

export function sourceMissing(entries: SourceEntry[]): string[] {
  const out: string[] = []
  for (const e of entries) for (const f of SOURCE_FIELDS) if (!e[f.key].trim()) out.push(`${e.kind} ${f.label}`)
  return out
}

export const sourceLine = (e: SourceEntry) => [e.site, e.author, e.url].map((s) => s.trim()).join(' · ')

export interface WriteFields {
  name: string
  birth: string
  birthPlace: string
  job: string
  deed: string
  great: string
}

/** 찾은 글을 15글자 넘게 그대로 옮겼는지 (띄어쓰기 무시) */
export function copiedFrom(text: string, source: string, n = 15): boolean {
  const a = text.replace(/\s+/g, '')
  const b = source.replace(/\s+/g, '')
  if (a.length < n || !b) return false
  for (let i = 0; i + n <= a.length; i++) if (b.includes(a.slice(i, i + n))) return true
  return false
}

export const SELF_CHECKS = ['검색어를 잘 만들었어요', '믿을 수 있는 곳에서 찾았어요', '출처를 빠짐없이 썼어요', '내 말로 바꿔 썼어요', '사진은 수업에서만 써요']
