/** 이야기 문장마다 올린 장면 그림 (IndexedDB 'scenes', 키 = 인물 id). images 의 순서 = 이야기 문장 순서 */
import { useEffect, useState } from 'react'
import { idbDelete, idbGet, idbPut } from './db'

export interface SceneRecord {
  images: (Blob | null)[]
  updatedAt: number
}

type Listener = () => void
const listeners = new Set<Listener>()
export function notifyScenesChanged() {
  listeners.forEach((l) => l())
}

export async function getScenes(personId: string): Promise<(Blob | null)[]> {
  try {
    const rec = await idbGet<SceneRecord>('scenes', personId)
    return (rec?.images ?? []).map((b) => (b instanceof Blob ? b : null))
  } catch {
    return []
  }
}

export async function saveScenes(personId: string, images: (Blob | null)[]): Promise<void> {
  if (images.some(Boolean)) await idbPut('scenes', personId, { images, updatedAt: Date.now() } satisfies SceneRecord)
  else await idbDelete('scenes', personId)
  notifyScenesChanged()
}

export async function deleteScenes(personId: string): Promise<void> {
  await idbDelete('scenes', personId)
  notifyScenesChanged()
}

/** 문장마다 장면 그림 주소 (없으면 undefined → 직접 그린 그림을 쓴다) */
export function useScenes(personId: string): (string | undefined)[] {
  const [urls, setUrls] = useState<(string | undefined)[]>([])
  useEffect(() => {
    let alive = true
    let made: string[] = []
    const load = () =>
      void getScenes(personId).then((images) => {
        if (!alive) return
        made.forEach((u) => URL.revokeObjectURL(u))
        const next = images.map((b) => (b ? URL.createObjectURL(b) : undefined))
        made = next.filter((u) => u !== undefined)
        setUrls(next)
      })
    load()
    listeners.add(load)
    return () => {
      alive = false
      listeners.delete(load)
      made.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [personId])
  return urls
}
