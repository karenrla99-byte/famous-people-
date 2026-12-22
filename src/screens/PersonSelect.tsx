import { ArtTile, personArt, personTint } from '../components/Art'
import { BackButton, BigButton, ScreenTitle } from '../components/common'
import { peopleOfTopic, type Topic } from '../data/levels'
import type { Person } from '../data/types'
import { useVisiblePeople } from '../lib/people'

interface Props {
  topic: Topic
  onPick: (person: Person) => void
  onBack: () => void
}

/** 고른 주제의 인물 카드: 그림 + 이름만 (설명은 이야기에서 듣는다) */
export function PersonSelect({ topic, onPick, onBack }: Props) {
  const shown = peopleOfTopic(useVisiblePeople(), topic)

  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech={`누구를 알아볼까요? ${shown.map((p) => p.name).join(', ')}.`}>누구를 알아볼까요?</ScreenTitle>
      {shown.length === 0 && <p className="empty">보이는 인물이 없어요. 선생님께 말해요.</p>}
      <div className="btn-grid">
        {shown.map((p) => (
          <BigButton key={p.id} label={p.name} icon={<ArtTile name={personArt(p)} tint={personTint(p)} size={120} />} noSpeak onClick={() => onPick(p)} />
        ))}
      </div>
    </div>
  )
}
