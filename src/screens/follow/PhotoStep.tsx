import { Pic } from '../../components/Pic'
import { useState } from 'react'
import { ScreenTitle } from '../../components/common'
import type { Person, PhotoCandidate } from '../../data/types'
import { photoCredit } from './render'

interface Props {
  person: Person
  /** 데이터 사진 + 사진 보관함 (undefined = 읽는 중) */
  candidates: PhotoCandidate[] | undefined
  onDone: (photo: PhotoCandidate | null) => void
}

/** 후보 6장 중 1장 고르기 + "이 사람이 맞아요" 확인 */
export function PhotoStep({ person, candidates, onDone }: Props) {
  const [picked, setPicked] = useState<PhotoCandidate | null>(null)

  if (!candidates) return <p className="empty">사진을 불러오는 중이에요…</p>

  if (candidates.length === 0) {
    return (
      <>
        <ScreenTitle speech="사진이 아직 없어요. 사진 없이 넘어가요.">사진 고르기</ScreenTitle>
        <div className="coming-soon">
          <span aria-hidden><Pic e={person.emoji} /></span>
          <p>사진이 아직 없어요.</p>
          <p className="coming-detail">선생님이 설정의 사진 보관함에 사진을 넣으면 여기에서 고를 수 있어요.</p>
        </div>
        <button type="button" className="next-btn" onClick={() => onDone(null)}>
          사진 없이 넘어가기
        </button>
      </>
    )
  }

  if (picked) {
    return (
      <>
        <ScreenTitle speech={`이 사람이 ${person.name} 맞나요?`}>이 사람이 {person.name} 맞나요?</ScreenTitle>
        <figure className="photo-confirm">
          <img src={picked.file} alt={`${person.name} 사진 후보`} />
          <figcaption>
            출처: {photoCredit(picked)}
          </figcaption>
        </figure>
        <div className="btn-pair">
          <button type="button" className="next-btn" onClick={() => onDone(picked)}>
            이 사람이 맞아요
          </button>
          <button type="button" className="sub-btn" onClick={() => setPicked(null)}>
            ↩ 다시 고를래요
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <ScreenTitle speech={`${person.name}의 사진을 하나 골라요.`}>{person.name}의 사진을 골라요</ScreenTitle>
      <div className="photo-grid">
        {candidates.map((p) => (
          <button key={p.file} type="button" className="photo-card" onClick={() => setPicked(p)}>
            <img src={p.file} alt="사진 후보" />
            <span className="photo-credit">출처: {p.source}</span>
          </button>
        ))}
      </div>
    </>
  )
}
