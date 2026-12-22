/**
 * 사진 보관함 (IndexedDB 'photos', 키 = 사진 id)
 * 선생님이 출처를 적은 사진을 인물별로 미리 넣어 두면, 학생이 '사진 고르기'에서 고른다.
 * 출처(사이트 이름·만든 사람·이용 조건)를 비우면 넣을 수 없다.
 */
import { useEffect, useState } from 'react'
import type { Person, PhotoCandidate } from '../data/types'
import { idbDelete, idbGet, idbKeys, idbPut } from './db'

export interface PhotoRecord {
  id: string
  personId: string
  blob: Blob
  source: string
  author: string
  license: string
  url?: string
  addedAt: number
}

/** 이용 조건 고르기 (직접 쓰기도 가능) */
export const LICENSES = [
  'CC0 (조건 없음)',
  '퍼블릭 도메인',
  'CC BY (출처 표시)',
  'CC BY-SA (출처 표시·같은 조건)',
  '공공누리 제1유형',
  '내가 찍은 사진',
  '수업 안에서만 (공개 금지)',
]

/** 한 사람의 사진 후보는 6장까지 보여 줌 */
export const MAX_CANDIDATES = 6

type Listener = () => void
const listeners = new Set<Listener>()
export function notifyPhotosChanged() {
  listeners.forEach((l) => l())
}

export async function listPhotos(personId?: string): Promise<PhotoRecord[]> {
  try {
    const keys = await idbKeys('photos')
    const recs = await Promise.all(keys.map((k) => idbGet<PhotoRecord>('photos', k)))
    return recs
      .filter((r): r is PhotoRecord => !!r && r.blob instanceof Blob && (!personId || r.personId === personId))
      .sort((a, b) => a.addedAt - b.addedAt)
  } catch {
    return []
  }
}

export async function savePhoto(rec: PhotoRecord): Promise<void> {
  await idbPut('photos', rec.id, rec)
  notifyPhotosChanged()
}

export async function deletePhoto(id: string): Promise<void> {
  await idbDelete('photos', id)
  notifyPhotosChanged()
}

export async function deletePhotosOf(personId: string): Promise<void> {
  for (const r of await listPhotos(personId)) await idbDelete('photos', r.id)
  notifyPhotosChanged()
}

export function newPhotoId(): string {
  return `ph-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** 너무 큰 사진은 긴 쪽 1600px로 줄여서 저장 공간을 아낀다 */
export async function shrinkImage(file: Blob, max = 1600): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('사진을 열 수 없어요'))
      i.src = url
    })
    const w = img.naturalWidth
    const h = img.naturalHeight
    if (Math.max(w, h) <= max && file.size < 1.5 * 1024 * 1024) return file
    const k = Math.min(1, max / Math.max(w, h))
    const c = document.createElement('canvas')
    c.width = Math.round(w * k)
    c.height = Math.round(h * k)
    const ctx = c.getContext('2d')
    if (!ctx) return file
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.9))
    return out ?? file
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 출처 칸이 다 채워졌는지 — 빠진 칸 이름 목록 */
export function missingCredit(p: { source: string; author: string; license: string }): string[] {
  const miss: string[] = []
  if (!p.source.trim()) miss.push('사이트 이름')
  if (!p.author.trim()) miss.push('만든 사람')
  if (!p.license.trim()) miss.push('이용 조건')
  return miss
}

/**
 * 한 인물의 사진 후보: 데이터에 들어 있는 사진 + 사진 보관함 (최대 6장)
 * undefined = 읽는 중
 */
export function usePhotoCandidates(person: Person): PhotoCandidate[] | undefined {
  const [state, setState] = useState<PhotoCandidate[] | undefined>(undefined)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const l = () => setVersion((v) => v + 1)
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  }, [])

  useEffect(() => {
    let alive = true
    const urls: string[] = []
    void listPhotos(person.id).then((recs) => {
      if (!alive) return
      const lib: PhotoCandidate[] = recs.map((r) => {
        const file = URL.createObjectURL(r.blob)
        urls.push(file)
        return { file, source: r.source, author: r.author, license: r.license, url: r.url, libraryId: r.id }
      })
      setState([...person.photos, ...lib].slice(0, MAX_CANDIDATES))
    })
    return () => {
      alive = false
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [person, version])

  return state
}

/** 사진 보관함 전체 (설정 화면용, 바뀌면 다시 읽음) */
export function usePhotoRecords(): PhotoRecord[] {
  const [recs, setRecs] = useState<PhotoRecord[]>([])
  useEffect(() => {
    let alive = true
    const load = () => void listPhotos().then((r) => alive && setRecs(r))
    load()
    listeners.add(load)
    return () => {
      alive = false
      listeners.delete(load)
    }
  }, [])
  return recs
}
