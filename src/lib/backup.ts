/**
 * 백업 파일(.zip): 설정(localStorage) + IndexedDB 전체(대표 그림, 사진 보관함, 완성 소개서, 임시 저장, 추가·수정한 인물, 이야기 장면 그림)
 *
 * zip 안 구조
 *   backup.json   { app, version, createdAt, settings, stores: { [store]: { [key]: value } } }
 *   files/0001.png ...  (값 안의 Blob 은 {"__file": "files/0001.png", "type": "image/png"} 로 바뀜)
 */
import { idbGet, idbKeys, idbPut, STORES, type StoreName } from './db'
import { loadJSON, saveJSON } from './storage'
import { notifyPeopleChanged } from './people'
import { notifyPhotosChanged } from './photos'
import { notifyScenesChanged } from './scenes'

const APP = 'bitnaneun'
const VERSION = 1
const LAST_BACKUP_KEY = 'lastBackupAt'

interface FileRef {
  __file: string
  type: string
}

function extOf(type: string) {
  if (type.includes('png')) return 'png'
  if (type.includes('jpeg')) return 'jpg'
  if (type.includes('webp')) return 'webp'
  if (type.includes('gif')) return 'gif'
  return 'bin'
}

export async function exportBackup(): Promise<Blob> {
  const JSZip = (await import('jszip')).default
  const zip = new JSZip()
  let n = 0

  const pack = (v: unknown): unknown => {
    if (v instanceof Blob) {
      n += 1
      const path = `files/${String(n).padStart(4, '0')}.${extOf(v.type)}`
      zip.file(path, v)
      return { __file: path, type: v.type } satisfies FileRef
    }
    if (Array.isArray(v)) return v.map(pack)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x)]))
    return v
  }

  const stores: Record<string, Record<string, unknown>> = {}
  for (const s of STORES) {
    stores[s] = {}
    for (const key of await idbKeys(s)) stores[s][key] = pack(await idbGet(s, key))
  }

  zip.file(
    'backup.json',
    JSON.stringify({ app: APP, version: VERSION, createdAt: new Date().toISOString(), settings: loadJSON('settings', {}), stores }, null, 1),
  )
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } })
  saveJSON(LAST_BACKUP_KEY, Date.now())
  return blob
}

export interface ImportSummary {
  sheets: number
  artworks: number
  photos: number
  people: number
  settings: boolean
}

/** 백업 불러오기: 지금 데이터에 합친다 (같은 것은 백업 것으로 바꿈) */
export async function importBackup(file: Blob, opts: { settings: boolean }): Promise<ImportSummary> {
  const JSZip = (await import('jszip')).default
  const zip = await JSZip.loadAsync(file)
  const json = zip.file('backup.json')
  if (!json) throw new Error('빛나는 사람들 백업 파일이 아니에요')
  const data = JSON.parse(await json.async('string'))
  if (data.app !== APP) throw new Error('빛나는 사람들 백업 파일이 아니에요')

  const unpack = async (v: unknown): Promise<unknown> => {
    if (v && typeof v === 'object' && '__file' in (v as object)) {
      const ref = v as FileRef
      const f = zip.file(ref.__file)
      if (!f) return undefined
      const buf = await f.async('arraybuffer')
      return new Blob([buf], { type: ref.type })
    }
    if (Array.isArray(v)) return Promise.all(v.map(unpack))
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = {}
      for (const [k, x] of Object.entries(v)) out[k] = await unpack(x)
      return out
    }
    return v
  }

  const summary: ImportSummary = { sheets: 0, artworks: 0, photos: 0, people: 0, settings: false }
  for (const s of STORES) {
    const entries = Object.entries((data.stores?.[s] ?? {}) as Record<string, unknown>)
    for (const [key, value] of entries) {
      await idbPut(s as StoreName, key, await unpack(value))
      if (s === 'sheets') summary.sheets++
      if (s === 'artworks') summary.artworks++
      if (s === 'photos') summary.photos++
      if (s === 'people') summary.people++
    }
  }
  notifyPeopleChanged()
  notifyPhotosChanged()
  notifyScenesChanged()
  if (opts.settings && data.settings && typeof data.settings === 'object') {
    saveJSON('settings', data.settings)
    summary.settings = true
  }
  return summary
}

export function lastBackupAt(): number | null {
  return loadJSON<number | null>(LAST_BACKUP_KEY, null)
}
