import { useState } from 'react'

interface Props {
  title: string
  message?: string
  onSubmit: (pin: string) => void
  onCancel: () => void
}

/** 4자리 숫자 입력 패드 (터치용 큰 버튼) */
export function PinPad({ title, message, onSubmit, onCancel }: Props) {
  const [value, setValue] = useState('')

  const press = (d: string) => {
    if (value.length >= 4) return
    const next = value + d
    setValue(next)
    if (next.length === 4) {
      setTimeout(() => {
        onSubmit(next)
        setValue('')
      }, 150)
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal pin-modal">
        <h2>{title}</h2>
        {message && <p className="pin-message">{message}</p>}
        <div className="pin-dots" aria-label={`${value.length}자리 입력함`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={i < value.length ? 'dot filled' : 'dot'} />
          ))}
        </div>
        <div className="pin-grid">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => press(d)}>
              {d}
            </button>
          ))}
          <button type="button" className="pin-sub" onClick={() => setValue(value.slice(0, -1))}>
            
          </button>
          <button type="button" onClick={() => press('0')}>
            0
          </button>
          <button type="button" className="pin-sub" onClick={onCancel}>
            닫기
          </button>
        </div>
      </div>
    </div>
  )
}
