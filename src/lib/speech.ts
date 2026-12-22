/** Web Speech API 한국어 읽어 주기 */

let koVoice: SpeechSynthesisVoice | null = null

function pickVoice() {
  try {
    const voices = window.speechSynthesis.getVoices()
    koVoice = voices.find((v) => v.lang === 'ko-KR') ?? voices.find((v) => v.lang.startsWith('ko')) ?? null
  } catch {
    koVoice = null
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text: string): void {
  if (!canSpeak() || !text) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'
    if (koVoice) u.voice = koVoice
    u.rate = 0.9
    window.speechSynthesis.speak(u)
  } catch {
    /* 무시 */
  }
}

export function stopSpeaking(): void {
  try {
    window.speechSynthesis?.cancel()
  } catch {
    /* 무시 */
  }
}
