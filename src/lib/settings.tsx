import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { HelpLevel } from '../data/types'
import { loadJSON, saveJSON } from './storage'
import { speak } from './speech'

export type SpeechMode = 'auto' | 'button' | 'off'
export type FontScale = 'normal' | 'large' | 'xlarge'
export type ControlPosition = 'default' | 'bottom'

export interface Settings {
  /** 4자리 PIN. null이면 아직 정하지 않음 */
  pin: string | null
  defaultHelpLevel: HelpLevel
  speechMode: SpeechMode
  fontScale: FontScale
  highContrast: boolean
  controlPosition: ControlPosition
  /** 진짜 검색(구글·네이버 링크) — 기본 끔 */
  realSearch: boolean
  /** 구글 검색에 세이프서치(safe=active) 붙이기 */
  safeSearch: boolean
  /** 양면 인쇄 뒷장 방향 뒤집기 (프린터마다 다름 — 기기 점검에서 정함) */
  printFlip: boolean
  padletUrl: string
  /** 연습 검색에서 위키미디어 공용 사진 찾기 보이기 */
  practicePhotos: boolean
  /** 숨긴 인물 id */
  hiddenPeople: string[]
}

const DEFAULTS: Settings = {
  pin: null,
  defaultHelpLevel: 'mid',
  speechMode: 'button',
  fontScale: 'normal',
  highContrast: false,
  controlPosition: 'default',
  realSearch: false,
  safeSearch: true,
  printFlip: false,
  padletUrl: '',
  practicePhotos: true,
  hiddenPeople: [],
}

interface Ctx {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  /** 읽어 주기가 꺼져 있지 않을 때만 읽음 */
  say: (text: string) => void
}

const SettingsContext = createContext<Ctx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULTS, ...loadJSON<Partial<Settings>>('settings', {}) }))

  useEffect(() => {
    saveJSON('settings', settings)
    const root = document.documentElement
    root.dataset.font = settings.fontScale
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal'
    root.dataset.controls = settings.controlPosition
  }, [settings])

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [])
  const say = useCallback(
    (text: string) => {
      if (settings.speechMode !== 'off') speak(text)
    },
    [settings.speechMode],
  )

  const value = useMemo(() => ({ settings, update, say }), [settings, update, say])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('SettingsProvider 안에서 써야 해요')
  return ctx
}
