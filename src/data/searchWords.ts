/**
 * 수준 2 '찾아봐요' — 검색어 만들기에 쓰는 낱말.
 * 인물 이름은 인수인계 문서 7장의 인물 표에서 가져왔다 (이름만, 사실 설명 없음).
 */

export interface TopicWords {
  /** 이 주제의 핵심 낱말 (하나는 꼭 들어가야 🟢) */
  core: string[]
  /** 본보기 검색어에 쓰는 낱말 (core 가운데 띄어쓰기 없는 것) */
  example: string[]
  /** 이름을 알 때 보여 줄 인물 */
  names: string[]
  /** 낱말 카드 그림 */
  emoji: Record<string, string>
}

export const TOPIC_WORDS: Record<string, TopicWords> = {
  defend: {
    core: ['나라를 지킨', '장군', '독립운동가', '위인'],
    example: ['장군'],
    names: ['이순신', '유관순', '안중근', '김구'],
    emoji: { '나라를 지킨': '🛡️', 장군: '⚔️', 독립운동가: '🇰🇷', 위인: '⭐' },
  },
  sport: {
    core: ['운동선수', '금메달', '국가대표', '올림픽'],
    example: ['운동선수'],
    names: ['손흥민', '김연아', '박지성', '박태환', '신의현', '김윤지'],
    emoji: { 운동선수: '🏃', 금메달: '🥇', 국가대표: '🇰🇷', 올림픽: '🏟️' },
  },
  art: {
    core: ['화가', '그림', '미술가', '작품'],
    example: ['화가'],
    names: ['김홍도', '신윤복', '이중섭', '백남준'],
    emoji: { 화가: '👩‍🎨', 그림: '🖼️', 미술가: '🎨', 작품: '🏛️' },
  },
  music: {
    core: ['음악가', '피아니스트', '성악가', '바이올리니스트'],
    example: ['음악가'],
    names: ['조수미', '조성진', '정경화', '클라라 주미 강', '임윤찬'],
    emoji: { 음악가: '🎵', 피아니스트: '🎹', 성악가: '🎤', 바이올리니스트: '🎻' },
  },
  writing: {
    core: ['작가', '시인', '소설가', '동화'],
    example: ['작가'],
    names: ['윤동주', '이육사', '김소월', '방정환', '박경리', '허균', '허난설헌'],
    emoji: { 작가: '✍️', 시인: '📜', 소설가: '📚', 동화: '🧸' },
  },
  invent: {
    core: ['발명', '과학자', '발명가', '만든'],
    example: ['발명가'],
    names: ['세종대왕', '장영실'],
    emoji: { 발명: '💡', 과학자: '🔬', 발명가: '🛠️', 만든: '🔧' },
  },
  gangneung: {
    core: ['강릉', '위인', '인물'],
    example: ['강릉', '위인'],
    names: ['신사임당', '율곡 이이', '허균', '허난설헌'],
    emoji: { 강릉: '🌊', 위인: '⭐', 인물: '🧑' },
  },
}

/** 좁히기: 언제? */
export const ERAS = [
  { id: 'old', emoji: '🏯', label: '옛날 사람', word: '조선' },
  { id: 'now', emoji: '📱', label: '요즘 사람', word: '현대' },
  { id: 'any', emoji: '🤷', label: '상관없어요', word: '' },
] as const
export type EraId = (typeof ERAS)[number]['id']

/** 좁히기: 어디? */
export const PLACES = [
  { id: 'korea', emoji: '🇰🇷', label: '우리나라 사람', word: '한국' },
  { id: 'any', emoji: '🌏', label: '상관없어요', word: '' },
] as const
export type PlaceId = (typeof PLACES)[number]['id']

/** 검색어에 필요 없는 낱말 (빼야 해요) */
export const JUNK_WORDS = ['나는', '궁금해요', '재미있는', '알려 줘', '좋아하는', '정말', '누구야?', '찾아 줘']
/** 직접 쓰면 '알려 줘'가 '알려'와 '줘'로 나뉘므로 나뉜 말도 함께 본다 */
const JUNK_PARTS = new Set(JUNK_WORDS.flatMap((w) => [w, ...w.split(' ')]))
export const isJunkWord = (w: string) => JUNK_PARTS.has(w)

/** 낱말 카드 그림 (주제 밖 낱말) */
export const EXTRA_EMOJI: Record<string, string> = {
  한국: '🇰🇷',
  조선: '🏯',
  현대: '📱',
  나는: '🙋',
  궁금해요: '❓',
  재미있는: '😆',
  '알려 줘': '🗣️',
  좋아하는: '💗',
  정말: '❗',
  '누구야?': '🤔',
  '찾아 줘': '🔎',
}
