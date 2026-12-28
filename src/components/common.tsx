import { Pic } from './Pic'
import { useEffect, useState, type ReactNode } from 'react'
import { useSettings } from '../lib/settings'
import { Art, type ArtName } from './Art'
import { Icon } from './Icon'

/** 읽어 주기 버튼 (읽어 주기가 꺼져 있으면 숨김) */
export function SpeakButton({ text, label = '읽어 주기' }: { text: string; label?: string }) {
  const { settings, say } = useSettings()
  if (settings.speechMode === 'off') return null
  return (
    <button
      type="button"
      className="speak-btn"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation()
        say(text)
      }}
    >
      <Icon name="speaker" size={24} />
    </button>
  )
}

/** 화면 제목. '자동' 모드면 화면에 들어올 때 읽어 줌 */
export function ScreenTitle({ children, speech }: { children: ReactNode; speech: string }) {
  const { settings, say } = useSettings()
  useEffect(() => {
    if (settings.speechMode === 'auto') say(speech)
    // 화면이 바뀔 때만 읽는다
  }, [speech])
  return (
    <div className="screen-title">
      <h1>{children}</h1>
      <SpeakButton text={speech} />
    </div>
  )
}

interface BigButtonProps {
  emoji?: string
  /** 이모지 대신 그리는 그림 */
  icon?: ReactNode
  label: string
  sub?: string
  onClick: () => void
  color?: 'yellow' | 'blue' | 'green' | 'pink' | 'purple' | 'gray'
  selected?: boolean
  /** 읽어 줄 글 (기본: label + sub) */
  speech?: string
  /** 화면 제목이 보기를 다 읽어 주면 카드마다 읽기 단추를 두지 않는다 */
  noSpeak?: boolean
  /** 그림을 왼쪽에 두는 가로 카드 */
  wide?: boolean
}

/** 큰 그림 버튼 (최소 80px) */
export function BigButton({ emoji, icon, label, sub, onClick, color = 'yellow', selected, speech, noSpeak, wide }: BigButtonProps) {
  const text = speech ?? [label, sub].filter(Boolean).join('. ')
  return (
    <div className={`big-btn-wrap color-${color}${selected ? ' selected' : ''}${icon ? ' with-art' : ''}${wide ? ' wide' : ''}`}>
      <button type="button" className="big-btn" onClick={onClick} aria-pressed={selected}>
        {icon}
        {!icon && emoji && <span className="big-btn-emoji" aria-hidden><Pic e={emoji} /></span>}
        <span className="big-btn-text">
          <span className="big-btn-label">{label}</span>
          {sub && <span className="big-btn-sub">{sub}</span>}
        </span>
      </button>
      {!noSpeak && <SpeakButton text={text} />}
    </div>
  )
}

export function BackButton({ onClick, label = '뒤로' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className="back-btn" onClick={onClick}>
      <Icon name="back" size={26} />
      {label}
    </button>
  )
}

/** 모든 화면 하단 저작권. 인스타 주소는 첫 화면에서만 클릭 가능 */
export function Footer({ linkable }: { linkable: boolean }) {
  return (
    <footer className="footer">
      © 2026 특수교사 은티{'\u00a0·\u00a0'}
      {linkable ? (
        <a href="https://www.instagram.com/special_eun_t" target="_blank" rel="noopener noreferrer">
          @special_eun_t
        </a>
      ) : (
        <span>@special_eun_t</span>
      )}
    </footer>
  )
}

/** 좌측 상단 전체화면 버튼 */
export function FullscreenButton() {
  const [isFull, setIsFull] = useState(() => !!document.fullscreenElement)
  useEffect(() => {
    const onChange = () => setIsFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      /* 지원하지 않는 브라우저 */
    }
  }
  return (
    <button type="button" className="corner-btn" onClick={toggle} aria-label={isFull ? '전체화면 끝내기' : '전체화면'}>
      <Icon name={isFull ? 'shrink' : 'expand'} />
      <span className="corner-label">{isFull ? '작게' : '크게'}</span>
    </button>
  )
}

/** 진행 막대: 단계 이름 + 몇 번째인지 (단계 목록 대신) */
export function Progress({ index, total, label, art }: { index: number; total: number; label: string; art?: ArtName }) {
  const pct = Math.round(((index + 1) / total) * 100)
  return (
    <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label={`${total}단계 중 ${index + 1}단계: ${label}`}>
      <div className="progress-text">
        <span className="progress-label">
          {art && <Art name={art} size={34} />}
          {label}
        </span>
        <span className="progress-count">
          {index + 1} / {total}
        </span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
