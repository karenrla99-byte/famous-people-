import { ArtTile, TINTS, type ArtName } from '../components/Art'
import { BackButton, BigButton, ScreenTitle } from '../components/common'
import { TOPICS, type Topic } from '../data/levels'

const ART: Record<string, ArtName> = {
  defend: 'defend', sport: 'sport', art: 'art', music: 'music', writing: 'writing', invent: 'invent', gangneung: 'gangneung',
}

interface Props {
  onPick: (topic: Topic) => void
  onBack: () => void
}

export function TopicSelect({ onPick, onBack }: Props) {
  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech={`어떤 사람을 찾아볼까요? ${TOPICS.map((t) => t.label).join(", ")}.`}>어떤 사람을 찾아볼까요?</ScreenTitle>
      <div className="btn-grid">
        {TOPICS.map((t, i) => (
          <BigButton
            key={t.id}
            label={t.label}
            icon={<ArtTile name={ART[t.id] ?? 'shine'} tint={TINTS[i % TINTS.length]} size={120} />}
            noSpeak
            onClick={() => onPick(t)}
          />
        ))}
      </div>
    </div>
  )
}
