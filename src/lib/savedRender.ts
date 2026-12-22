import { useEffect, useState } from 'react'
import { getArtwork } from './artwork'
import { usePeople } from './people'
import type { SavedSheet, SheetRender } from './sheets'

/** 보관한 소개서 → 그리기용 데이터 (사진·대표 그림 파일을 주소로 바꿈) */
export function useSavedRenders(sheets: SavedSheet[]): Map<string, SheetRender> {
  const [map, setMap] = useState<Map<string, SheetRender>>(new Map())
  const { people } = usePeople()

  useEffect(() => {
    let alive = true
    const urls: string[] = []
    const url = (b: Blob) => {
      const u = URL.createObjectURL(b)
      urls.push(u)
      return u
    }
    ;(async () => {
      const art = new Map<string, { url?: string; lineArtUrl?: string; caption?: string }>()
      for (const id of new Set(sheets.map((s) => s.personId))) {
        const rec = await getArtwork(id)
        const person = people.find((p) => p.id === id)
        if (rec) art.set(id, { url: url(rec.image), lineArtUrl: rec.lineArt ? url(rec.lineArt) : undefined, caption: rec.caption })
        else if (person?.artwork) art.set(id, { url: person.artwork.file, lineArtUrl: person.artwork.lineArt, caption: person.artwork.caption })
      }
      const m = new Map<string, SheetRender>()
      for (const s of sheets) {
        const a = art.get(s.personId)
        m.set(s.id, {
          ...s.fields,
          photoUrl: s.photo ? url(s.photo.blob) : undefined,
          photoCredit: s.photo?.credit ?? s.fields.photoCredit,
          artworkUrl: a?.url,
          lineArtUrl: a?.lineArtUrl,
          caption: s.fields.caption ?? a?.caption,
          decor: s.decor,
        })
      }
      if (alive) setMap(m)
    })()
    return () => {
      alive = false
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [sheets, people])

  return map
}
