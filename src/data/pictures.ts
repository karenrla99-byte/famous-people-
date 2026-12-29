import { PEOPLE } from './people'

/**
 * 앱에 들어 있는 그림 (그림-에셋 → scripts/pictures.py → src/assets/pictures)
 * 선생님이 설정에서 올린 그림이 있으면 그 그림이 먼저 나온다.
 */
const FILES = import.meta.glob<string>('../assets/pictures/**/*.webp', { eager: true, query: '?url', import: 'default' })
const pic = (name: string): string | undefined => FILES[`../assets/pictures/${name}.webp`]

const ART_CAPTION: Record<string, string> = {
  'yi-sun-sin': '바다 위의 거북선',
  sejong: '훈민정음 책과 붓',
  'yu-gwan-sun': '함께 든 태극기',
  'kim-gu': '태극기와 책',
  'son-heung-min': '축구공과 골대',
  'kim-yu-na': '스케이트와 금메달',
  'shin-saimdang': '풀과 벌레 그림',
  'yi-i': '책과 오죽헌',
  'heo-gyun': '홍길동 이야기책',
  'heo-nanseolheon': '붓과 종이',
}

/** 대표 그림 */
export function builtinArtwork(personId: string): { url: string; caption: string } | undefined {
  const url = pic(`art/${personId}`)
  return url ? { url, caption: ART_CAPTION[personId] ?? '대표 그림' } : undefined
}

/** 이야기 장면: 문장이 처음 그대로일 때만 (문장을 고치면 그림과 안 맞을 수 있다) */
export function builtinScene(personId: string, line: string): string | undefined {
  const i = PEOPLE.find((p) => p.id === personId)?.story.indexOf(line.trim()) ?? -1
  return i < 0 ? undefined : pic(`scene/${personId}-${i + 1}`)
}

/** 출처·저작권 카드 그림 */
export const lessonPicture = (cardId: number) => pic(`lesson/${cardId}`)

/** 문제 보기 그림: 순서 = 그림-에셋/5-보기그림 의 번호 */
const CHOICE = 'busan jeju gwangju cheonan haeju plane car abc numbers swim hello together'.split(' ')
export const choicePicture = (name: string) => pic(`choice/${String(CHOICE.indexOf(name) + 1).padStart(2, '0')}`)

/** 작은 그림: 순서 = 그림-에셋/3-작은그림 의 번호 */
const SMALL = (
  '⚓ 🏯 🪖 🐢 💪 📜 👑 ❤️ 🇰🇷 🏡 ✊ 📣 📖 ⚽ 🏞️ 🥅 🔥 ⛸️ 🏙️ 🥇 🛡️ ⚔️ ⭐ 🏃 🏟️ 👩‍🎨 🖼️ 🎨 🏛️ 🎵 🎹 🎤 🎻 ✍️ 📚 🧸 💡 🔬 🛠️ 🔧 🌊 🧑 📱 🤷 🌏 ' +
  '🙋 ❓ 😆 🗣️ 💗 ❗ 🤔 🔎'
).split(' ')
const plain = (e: string) => e.replace(/\uFE0F/g, '').trim()
const SMALL_AT = new Map(SMALL.map((e, i) => [plain(e), String(i + 1).padStart(2, '0')]))

/** 이모지 자리에 쓰는 작은 그림 (없으면 이모지를 그대로 쓴다) */
export function smallPicture(emoji: string): string | undefined {
  const n = SMALL_AT.get(plain(emoji))
  return n && pic(`small/${n}`)
}
