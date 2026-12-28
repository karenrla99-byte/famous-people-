/**
 * 인물 목록 = 앱에 들어 있는 인물(data/people.ts) + 선생님이 고친 것·추가한 것(IndexedDB 'people').
 * 고친 인물은 같은 id로 덮어쓰고, [원래대로]를 누르면 덮어쓴 것만 지운다.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PEOPLE, toGroups } from '../data/people'
import type { Person } from '../data/types'
import { deleteArtwork } from './artwork'
import { idbDelete, idbGet, idbKeys, idbPut } from './db'
import { deletePhotosOf } from './photos'
import { deleteScenes } from './scenes'
import { useSettings } from './settings'

export interface PersonRecord {
  person: Person
  /** true = 선생님이 새로 추가한 인물 / false = 앱 인물을 고친 것 */
  custom: boolean
  createdAt: number
  updatedAt: number
}

const BUILTIN_IDS = new Set(PEOPLE.map((p) => p.id))
export const isBuiltin = (id: string) => BUILTIN_IDS.has(id)
export const builtinPerson = (id: string) => PEOPLE.find((p) => p.id === id)

type Listener = () => void
const listeners = new Set<Listener>()
/** 백업 불러오기 등 밖에서 인물 데이터를 바꿨을 때 */
export function notifyPeopleChanged() {
  listeners.forEach((l) => l())
}

async function loadRecords(): Promise<PersonRecord[]> {
  try {
    const keys = await idbKeys('people')
    const recs = await Promise.all(keys.map((k) => idbGet<PersonRecord>('people', k)))
    return recs
      .filter((r): r is PersonRecord => !!r && !!r.person?.id)
      .map((r) => ({ ...r, person: { ...r.person, groups: toGroups(r.person.groups ?? []) } }))
  } catch {
    return []
  }
}

export function mergePeople(records: PersonRecord[]): Person[] {
  const byId = new Map(records.map((r) => [r.person.id, r]))
  const base = PEOPLE.map((p) => byId.get(p.id)?.person ?? p)
  const added = records
    .filter((r) => r.custom && !BUILTIN_IDS.has(r.person.id))
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((r) => r.person)
  return [...base, ...added]
}

export async function savePerson(person: Person): Promise<void> {
  const old = await idbGet<PersonRecord>('people', person.id).catch(() => undefined)
  const now = Date.now()
  await idbPut('people', person.id, {
    person,
    custom: !BUILTIN_IDS.has(person.id),
    createdAt: old?.createdAt ?? now,
    updatedAt: now,
  } satisfies PersonRecord)
  notifyPeopleChanged()
}

/** 앱 인물: 고친 것과 장면 그림(고친 문장에 맞춘 것)을 지우고 원래대로 / 추가한 인물: 대표 그림·사진 보관함까지 지움 */
export async function removePerson(id: string): Promise<void> {
  await idbDelete('people', id)
  await deleteScenes(id).catch(() => undefined)
  if (!BUILTIN_IDS.has(id)) {
    await deleteArtwork(id).catch(() => undefined)
    await deletePhotosOf(id).catch(() => undefined)
  }
  notifyPeopleChanged()
}

export function newPersonId(): string {
  return `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

interface Ctx {
  people: Person[]
  /** 선생님이 고쳤거나 추가한 인물 id */
  editedIds: Set<string>
  ready: boolean
}

const PeopleContext = createContext<Ctx>({ people: PEOPLE, editedIds: new Set(), ready: false })

export function PeopleProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<PersonRecord[]>([])
  const [ready, setReady] = useState(false)

  const reload = useCallback(() => {
    void loadRecords().then((r) => {
      setRecords(r)
      setReady(true)
    })
  }, [])

  useEffect(() => {
    reload()
    listeners.add(reload)
    return () => {
      listeners.delete(reload)
    }
  }, [reload])

  const value = useMemo<Ctx>(
    () => ({ people: mergePeople(records), editedIds: new Set(records.map((r) => r.person.id)), ready }),
    [records, ready],
  )
  return <PeopleContext.Provider value={value}>{children}</PeopleContext.Provider>
}

export function usePeople(): Ctx {
  return useContext(PeopleContext)
}

/** 학생 화면에 보이는 인물 (설정에서 숨긴 인물 빼기) */
export function useVisiblePeople(): Person[] {
  const { people } = usePeople()
  const { settings } = useSettings()
  return people.filter((p) => !settings.hiddenPeople.includes(p.id))
}
