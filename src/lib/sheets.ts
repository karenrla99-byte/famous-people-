import type { GroupId, HelpLevel } from '../data/types'
import { idbDelete, idbGet, idbKeys, idbPut } from './db'

export type TemplateId = 'news' | 'magazine' | 'card'
export type ColorId = 'red' | 'orange' | 'green' | 'blue' | 'purple'
export type BorderId = 'line' | 'dashed' | 'stars' | 'laurel'
export type SheetSide = 'front' | 'back'

/** 마음대로 놓은 스티커. x·y = 가운데 자리, size = 너비 (모두 A4 쪽 1122×793 기준) */
export interface PlacedSticker {
  key: string
  id: string
  side: SheetSide
  x: number
  y: number
  size: number
}
export const STICKER_MIN = 40
export const STICKER_MAX = 420
export const STICKER_LIMIT = 20

export interface SheetDecor {
  template: TemplateId
  color: ColorId
  border: BorderId
  /** 예전에 저장한 소개서는 자리 이름(tl·tr…)으로 되어 있다 → placedStickers 로 읽는다 */
  stickers: PlacedSticker[] | Record<string, string>
  /** 분야별 장식 */
  groupDeco: boolean
}

export const DEFAULT_DECOR: SheetDecor = {
  template: 'news',
  color: 'blue',
  border: 'line',
  stickers: [],
  groupDeco: true,
}

/** 예전 자리 → [x, y, 크기] */
const OLD_SLOTS: Record<string, [number, number, number]> = {
  tl: [34, 34, 56], tr: [1088, 34, 56], ml: [24, 396, 44], mr: [1098, 396, 44], bl: [34, 759, 56], br: [1088, 759, 56],
}

/** 스티커 목록 (예전 자리 방식은 앞·뒷장 모두에 붙어 있었다) */
export function placedStickers(d: SheetDecor): PlacedSticker[] {
  if (Array.isArray(d.stickers)) return d.stickers
  return Object.entries(d.stickers ?? {}).flatMap(([slot, id]) => {
    const p = OLD_SLOTS[slot]
    if (!p || !id) return []
    return (['front', 'back'] as const).map((side) => ({ key: `${slot}-${side}`, id, side, x: p[0], y: p[1], size: p[2] }))
  })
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
