import type { SheetDecor, SheetRender } from '../../lib/sheets'
import type { FollowResult } from './types'

export function photoCredit(p: { source: string; author: string; license: string; url?: string }): string {
  return [p.source, p.author, p.license, p.url].filter(Boolean).join(' · ')
}

/** 수준 1 결과 → 소개서 그리기용 데이터 */
export function followToRender(r: FollowResult, decor: SheetDecor): SheetRender {
  return {
    name: r.answers.who ?? r.person.name,
    birth: r.person.birth,
    birthPlace: r.answers.whenWhere ?? '',
    job: r.answers.job ?? '',
    deed: r.answers.deed ?? '',
    great: r.answers.great ?? '',
    maker: r.maker,
    emoji: r.person.emoji,
    groups: r.person.groups,
    photoUrl: r.photo?.file,
    photoCredit: r.photo ? photoCredit(r.photo) : undefined,
    artworkUrl: r.artwork?.url,
    lineArtUrl: r.artwork?.lineArtUrl,
    caption: r.artwork?.caption,
    decor,
  }
}
