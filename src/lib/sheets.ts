import type { GroupId, HelpLevel } from '../data/types'
import { idbDelete, idbGet, idbKeys, idbPut } from './db'

export type TemplateId = 'news' | 'magazine' | 'card'
export type ColorId = 'red' | 'orange' | 'green' | 'blue' | 'purple'
export type BorderId = 'line' | 'dashed' | 'stars' | 'laurel'
/** 스티커가 붙는 여백 자리 (글자를 가리지 않는 곳) */
export type StickerSlot = 'tl' | 'tr' | 'ml' | 'mr' | 'bl' | 'br'
export const STICKER_SLOTS: StickerSlot[] = ['tl', 'tr', 'ml', 'mr', 'bl', 'br']

export interface SheetDecor {
  template: TemplateId
  color: ColorId
  border: BorderId
  stickers: Partial<Record<StickerSlot, string>>
  /** 분야별 장식 */
  groupDeco: boolean
}

export const DEFAULT_DECOR: SheetDecor = {
  template: 'news',
  color: 'blue',
  border: 'line',
  stickers: {},
  groupDeco: true,
}

export const COLORS: Record<ColorId, { name: string; main: string; soft: string }> = {
  red: { name: '빨강', main: '#d32f2f', soft: '#ffebee' },
  orange: { name: '주황', main: '#ef6c00', soft: '#fff3e0' },
  green: { name: '초록', main: '#2e7d32', soft: '#e8f5e9' },
  blue: { name: '파랑', main: '#324e90', soft: '#e4f1f8' },
  purple: { name: '보라', main: '#6a1b9a', soft: '#f3e5f5' },
}

/** 스스로 점검표 표시 */
export type CheckMark = 'good' | 'some' | 'next'
export const CHECK_MARKS: Record<CheckMark, { emoji: string; label: string }> = {
  good: { emoji: '😀', label: '잘했어요' },
  some: { emoji: '🙂', label: '조금 했어요' },
  next: { emoji: '🤔', label: '다음에 더' },
}

/** 수준 2 뒷장 '내가 찾은 것' */
export interface FoundInfo {
  queries: string[]
  /** "사이트 · 만든 사람 · 주소" 한 줄씩 */
  sources: { kind: string; line: string }[]
  checks: { label: string; mark: CheckMark }[]
}

/** 화면·인쇄·이미지에 그리는 데 필요한 것 */
export interface SheetRender {
  name: string
  birth: string
  birthPlace: string
  job: string
  deed: string
  great: string
  maker: string
  emoji: string
  groups: GroupId[]
  photoUrl?: string
  photoCredit?: string
  artworkUrl?: string
  lineArtUrl?: string
  caption?: string
  /** 수준 2: 찾은 것 정리 */
  found?: FoundInfo
  /** 뒷장: 대표 그림(기본) 또는 '내가 찾은 것' */
  back?: 'art' | 'found'
  decor: SheetDecor
}

/** 뒷장이 있는지 */
export function sheetHasBack(d: SheetRender): boolean {
  return d.back === 'found' ? !!d.found : !!d.artworkUrl
}

/** IndexedDB 'sheets' 에 보관하는 완성 소개서 */
export interface SavedSheet {
  id: string
  createdAt: number
  personId: string
  level: HelpLevel
  fields: Omit<SheetRender, 'photoUrl' | 'artworkUrl' | 'lineArtUrl' | 'decor'>
  /** 학생이 고른 사진 (주소가 바뀌어도 남도록 파일로 보관) */
  photo?: { blob: Blob; credit: string }
  decor: SheetDecor
}

export function newSheetId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export async function saveSheet(sheet: SavedSheet): Promise<void> {
  await idbPut('sheets', sheet.id, sheet)
}

export async function listSheets(): Promise<SavedSheet[]> {
  try {
    const keys = await idbKeys('sheets')
    const all = await Promise.all(keys.map((k) => idbGet<SavedSheet>('sheets', k)))
    return all.filter((s): s is SavedSheet => !!s).sort((a, b) => b.createdAt - a.createdAt)
  } catch {
    return []
  }
}

export async function deleteSheet(id: string): Promise<void> {
  await idbDelete('sheets', id)
}

/** 긴 글은 글자를 작게 */
export function fitSize(text: string, base: number, longAt = 30): number {
  const n = [...(text ?? '')].length
  if (n <= longAt) return base
  return Math.max(base * 0.62, base * (longAt / n) ** 0.5)
}
