import { useEffect, useRef } from 'react'
import { ChoicePic } from '../../components/ChoicePic'
import { SpeakButton } from '../../components/common'
import type { Person, QuizItem } from '../../data/types'
import { useSettings } from '../../lib/settings'
import { storyHint } from '../../lib/storyHint'
import { ScenePic } from './StoryStep'

/** 힌트 창: 문제와 맞는 이야기 그림 + 문장 + 힌트 */
export function HintPopup({ person, q, onClose }: { person: Person; q: QuizItem; onClose: () => void }) {
  const { settings, say } = useSettings()
  const { page, matched } = storyHint(person, q)
  const line = matched ? person.story[page] : ''
  const text = [line, q.hint].filter(Boolean).join(' ')
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    close.current?.focus()
    if (settings.speechMode === 'auto') say(`힌트. ${text}`)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
    // 창이 열릴 때 한 번만
  }, [])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal hint-modal" role="dialog" aria-modal="true" aria-label="힌트" onClick={(e) => e.stopPropagation()}>
        <h2>힌트</h2>
        <ScenePic person={person} page={page} />
        {line && <p className="hint-line">{line}</p>}
        <div className="hint-tip">
          {!matched && <ChoicePic text={q.answer} />}
          <span>{q.hint}</span>
          <SpeakButton text={text} />
        </div>
        <button type="button" className="next-btn" ref={close} onClick={onClose}>
          다시 골라 볼래요
        </button>
      </div>
    </div>
  )
}
