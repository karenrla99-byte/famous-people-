import { useEffect, useRef, useState } from 'react'
import { canListen, listenOnce } from '../lib/voice'
import { Icon } from './Icon'

interface Props {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label: string
  multiline?: boolean
  maxLength?: number
}

/** 키보드 또는 음성으로 쓰는 칸 */
export function VoiceTextInput({ value, onChange, placeholder, label, multiline, maxLength = 80 }: Props) {
  const [listening, setListening] = useState(false)
  const stopRef = useRef<() => void>(() => {})

  useEffect(() => () => stopRef.current(), [])

  const toggleMic = () => {
    if (listening) {
      stopRef.current()
      setListening(false)
      return
    }
    setListening(true)
    stopRef.current = listenOnce(
      (text) => onChange((value ? value + ' ' : '') + text),
      () => setListening(false),
    )
  }

  return (
    <div className="voice-input">
      {multiline ? (
        <textarea
          aria-label={label}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          rows={2}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type="text"
          aria-label={label}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {canListen() && (
        <button
          type="button"
          className={listening ? 'mic-btn on' : 'mic-btn'}
          onClick={toggleMic}
          aria-label={listening ? '듣기 멈추기' : '말로 쓰기'}
        >
          <Icon name={listening ? 'stop' : 'mic'} size={30} />
        </button>
      )}
    </div>
  )
}
