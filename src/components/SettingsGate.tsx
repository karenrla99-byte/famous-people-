import { useState } from 'react'
import { useSettings } from '../lib/settings'
import { PinPad } from './PinPad'

type Stage = 'enter' | 'create' | 'confirm'

/** 설정 열기 전 PIN 확인. PIN이 없으면 새로 만들기 */
export function SettingsGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const { settings, update } = useSettings()
  const [stage, setStage] = useState<Stage>(settings.pin ? 'enter' : 'create')
  const [draft, setDraft] = useState('')
  const [message, setMessage] = useState<string | undefined>(
    settings.pin ? undefined : '처음이에요. 선생님 비밀번호 4자리를 정해 주세요.',
  )

  if (stage === 'enter') {
    return (
      <PinPad
        title="선생님 비밀번호"
        message={message}
        onCancel={onCancel}
        onSubmit={(pin) => {
          if (pin === settings.pin) onPass()
          else setMessage('비밀번호가 달라요. 다시 눌러 주세요.')
        }}
      />
    )
  }
  if (stage === 'create') {
    return (
      <PinPad
        title="비밀번호 만들기"
        message={message}
        onCancel={onCancel}
        onSubmit={(pin) => {
          setDraft(pin)
          setStage('confirm')
          setMessage('한 번 더 눌러 주세요.')
        }}
      />
    )
  }
  return (
    <PinPad
      title="비밀번호 확인"
      message={message}
      onCancel={onCancel}
      onSubmit={(pin) => {
        if (pin === draft) {
          update({ pin })
          onPass()
        } else {
          setStage('create')
          setMessage('두 번 누른 숫자가 달라요. 처음부터 다시 정해 주세요.')
        }
      }}
    />
  )
}
