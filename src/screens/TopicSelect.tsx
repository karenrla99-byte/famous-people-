import { ArtTile, TINTS, type ArtName } from '../components/Art'
import { BackButton, BigButton, ScreenTitle } from '../components/common'
import { TOPICS, type Topic } from '../data/levels'

const ART: Record<string, ArtName> = {
  defend: 'defend', sport: 'sport', art: 'art', music: 'music', writing: 'writing', invent: 'invent', gangneung: 'gangneung',
  shine: 'shine', athlete: 'sport', artist: 'art',
}

interface Props {
  title: string
  topics?: Topic[]
  onPick: (topic: Topic) => void
  onBack: () => void
}

export function TopicSelect({ title, topics = TOPICS, onPick, onBack }: Props) {
  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech={`${title} ${topics.map((t) => t.label).join(', ')}.`}>{title}</ScreenTitle>
      {topics.length === 0 && <p className="empty">보이는 인물이 없어요. 선생님께 말해요.</p>}
      <div className="btn-grid">
        {topics.map((t) => (
          <BigButton
            key={t.id}
            label={t.label}
            icon={<ArtTile name={ART[t.id] ?? 'shine'} tint={TINTS[topics.indexOf(t) % TINTS.length]} size={120} />}
            noSpeak
            onClick={() => onPick(t)}
          />
        ))}
      </div>
    </div>
  )
}
