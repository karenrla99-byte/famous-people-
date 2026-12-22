/**
 * 연습 검색: 한국어 위키백과 + 위키미디어 공용 (키 없음, origin=* 로 CORS)
 * 작성자·이용 조건(라이선스)을 함께 받아 출처로 쓴다.
 */

const WP = 'https://ko.wikipedia.org/w/api.php'
const COMMONS = 'https://commons.wikimedia.org/w/api.php'

export interface WikiHit {
  title: string
  snippet: string
  url: string
}

export interface WikiArticle {
  title: string
  extract: string
  url: string
  thumb?: string
}

export interface CommonsPhoto {
  title: string
  thumb: string
  /** 사진 원본 페이지 */
  page: string
  author: string
  license: string
  description: string
}

export class WikiError extends Error {}

/** HTML 조각 → 글자 (태그 지우고 엔티티 풀기) */
export function stripHtml(html: string): string {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

async function get(base: string, params: Record<string, string>): Promise<unknown> {
  const url = `${base}?${new URLSearchParams({ ...params, format: 'json', origin: '*', formatversion: '2' })}`
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 10000)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new WikiError(`응답 ${res.status}`)
    return await res.json()
  } catch (e) {
    throw e instanceof WikiError ? e : new WikiError('인터넷에 연결할 수 없어요')
  } finally {
    clearTimeout(timer)
  }
}

/** 출처에 적을 주소 — 한글을 그대로 보여 준다 (읽고 옮겨 쓰기 쉽게) */
export const articleUrl = (title: string) => `https://ko.wikipedia.org/wiki/${title.replace(/ /g, '_')}`

export async function searchWiki(q: string, limit = 6): Promise<WikiHit[]> {
  const data = (await get(WP, { action: 'query', list: 'search', srsearch: q, srlimit: String(limit), srprop: 'snippet' })) as {
    query?: { search?: { title: string; snippet: string }[] }
  }
  return (data.query?.search ?? []).map((s) => ({ title: s.title, snippet: stripHtml(s.snippet), url: articleUrl(s.title) }))
}

export async function getArticle(title: string): Promise<WikiArticle> {
  const data = (await get(WP, {
    action: 'query',
    prop: 'extracts|pageimages',
    exintro: '1',
    explaintext: '1',
    exsentences: '5',
    pithumbsize: '400',
    titles: title,
    redirects: '1',
  })) as { query?: { pages?: { title: string; extract?: string; thumbnail?: { source: string } }[] } }
  const p = data.query?.pages?.[0]
  if (!p) throw new WikiError('글을 찾지 못했어요')
  return { title: p.title, extract: p.extract ?? '', url: articleUrl(p.title), thumb: p.thumbnail?.source }
}

interface ExtMeta {
  [k: string]: { value?: string } | undefined
}

export async function searchCommons(q: string, limit = 8): Promise<CommonsPhoto[]> {
  const data = (await get(COMMONS, {
    action: 'query',
    generator: 'search',
    gsrsearch: `${q} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '400',
  })) as {
    query?: { pages?: { title: string; index?: number; imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: ExtMeta }[] }[] }
  }
  const pages = [...(data.query?.pages ?? [])].sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
  return pages
    .map((p) => {
      const ii = p.imageinfo?.[0]
      const m = ii?.extmetadata ?? {}
      return {
        title: p.title.replace(/^File:|^파일:/, ''),
        thumb: ii?.thumburl ?? '',
        page: ii?.descriptionurl ?? '',
        author: stripHtml(m.Artist?.value ?? '') || '알 수 없음',
        license: stripHtml(m.LicenseShortName?.value ?? '') || '알 수 없음',
        description: stripHtml(m.ImageDescription?.value ?? '').slice(0, 120),
      }
    })
    .filter((p) => p.thumb)
}
