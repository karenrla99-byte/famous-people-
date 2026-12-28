import { builtinArtwork } from '../data/pictures'
import { useEffect, useState } from 'react'
import type { Person } from '../data/types'
import { idbDelete, idbGet, idbPut } from './db'

/** 선생님이 올린 대표 그림 (IndexedDB 'artworks', 키 = 인물 id) */
export interface ArtworkRecord {
  image: Blob
  lineArt?: Blob
  /** 한 줄 설명 (예: "거북선 — 이순신 장군이 만든 배예요") */
  caption: string
  width: number
  height: number
  updatedAt: number
}

export interface ResolvedArtwork {
  url: string
  lineArtUrl?: string
  caption: string
}

type Listener = () => void
const listeners = new Set<Listener>()
function notify() {
  listeners.forEach((l) => l())
}

export async function getArtwork(personId: string): Promise<ArtworkRecord | undefined> {
  try {
    return await idbGet<ArtworkRecord>('artworks', personId)
  } catch {
    return undefined
  }
}

export async function saveArtwork(personId: string, rec: ArtworkRecord): Promise<void> {
  await idbPut('artworks', personId, rec)
  notify()
}

export async function deleteArtwork(personId: string): Promise<void> {
  await idbDelete('artworks', personId)
  notify()
}

/** 그림 파일의 크기 읽기 */
export function readImageSize(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      reject(new Error('그림을 열 수 없어요'))
      URL.revokeObjectURL(url)
    }
    img.src = url
  })
}

/** 선생님이 올린 그림이 없을 때 쓰는 그림 */
export function defaultArtwork(person: Person): ResolvedArtwork | null {
  if (person.artwork) return { url: person.artwork.file, lineArtUrl: person.artwork.lineArt, caption: person.artwork.caption }
  return builtinArtwork(person.id) ?? null
}

/**
 * 인물의 대표 그림: 선생님이 올린 그림이 먼저, 없으면 데이터에 들어 있는 그림.
 * undefined = 읽는 중, null = 그림 없음
 */
export function useArtwork(person: Person): ResolvedArtwork | null | undefined {
  const [state, setState] = useState<ResolvedArtwork | null | undefined>(undefined)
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
    getArtwork(person.id).then((rec) => {
      if (!alive) return
      if (rec) {
        const url = URL.createObjectURL(rec.image)
        urls.push(url)
        let lineArtUrl: string | undefined
        if (rec.lineArt) {
          lineArtUrl = URL.createObjectURL(rec.lineArt)
          urls.push(lineArtUrl)
        }
        setState({ url, lineArtUrl, caption: rec.caption || `${person.name}의 대표 그림` })
      } else {
        setState(defaultArtwork(person))
      }
    })
    return () => {
      alive = false
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [person, version])

  return state
}
