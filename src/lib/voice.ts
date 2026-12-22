/** 음성으로 쓰기 (Web Speech API SpeechRecognition, Chrome/Edge) */

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type RecognitionCtor = new () => RecognitionLike

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function canListen(): boolean {
  return getCtor() !== null
}

/** 한 번 듣고 글자로 돌려줌. 멈추는 함수를 반환 */
export function listenOnce(onText: (text: string) => void, onEnd: () => void): () => void {
  const Ctor = getCtor()
  if (!Ctor) {
    onEnd()
    return () => {}
  }
  try {
    const r = new Ctor()
    r.lang = 'ko-KR'
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? ''
      if (text) onText(text.trim())
    }
    r.onerror = () => onEnd()
    r.onend = () => onEnd()
    r.start()
    return () => {
      try {
        r.stop()
      } catch {
        /* 무시 */
      }
    }
  } catch {
    onEnd()
    return () => {}
  }
}
