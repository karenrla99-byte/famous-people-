/** 도움 단계: 하 = 글자+그림 조각, 중 = 글자 조각, 상 = 직접 쓰기 */
export type HelpLevel = 'low' | 'mid' | 'high'

export type GroupId =
  | 'defend' // 나라를 지킨 위인
  | 'shine' // 나라를 빛낸 위인
  | 'gangneung' // 강릉의 위인
  | 'writer' // 글을 쓴 사람
  | 'athlete' // 운동선수
  | 'artist' // 예술가
  | 'musician' // 음악가

export interface Group {
  id: GroupId
  name: string
  emoji: string
}

/** 소개서 칸 순서와 같다: 누구? / 언제·어디서 / 무슨 일 / 한 일 / 멋진 점 */
export type QuizSlot = 'who' | 'whenWhere' | 'job' | 'deed' | 'great'

export interface QuizItem {
  slot: QuizSlot
  question: string
  choices: string[]
  answer: string
  hint: string
  /** 소개서 빈칸에 들어갈 조각 글자 */
  pieceText: string
  /** 하 단계에서 조각에 함께 보이는 그림(이모지) */
  pieceEmoji: string
}

export interface PhotoCandidate {
  file: string
  /** 출처: 사이트 이름 */
  source: string
  /** 만든 사람(찍은 사람) */
  author: string
  /** 이용 조건 (CC BY 등) */
  license: string
  /** 사진 주소(선택) */
  url?: string
  /** 선생님 사진 보관함(IndexedDB 'photos')의 사진이면 그 키 */
  libraryId?: string
}

export interface Person {
  id: string
  name: string
  groups: GroupId[]
  /** 그림 대신 쓰는 큰 이모지 (대표 그림이 없을 때 카드에 표시) */
  emoji: string
  birth: string
  birthPlace: string
  job: string
  oneLine: string
  /** 쉬운 글 4~6문장 */
  story: string[]
  quiz: QuizItem[]
  /** 멋진 점 보기 (하·중 단계에서 고르기) */
  greatChoices: string[]
  /** 대표 그림 (정은 선생님 그림). 없으면 퍼즐 단계를 건너뜀 */
  artwork?: { file: string; lineArt?: string; caption: string }
  photos: PhotoCandidate[]
  references: string[]
  /** 사실 확인이 끝나지 않은 데이터 */
  needsCheck: boolean
}
