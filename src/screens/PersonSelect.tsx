import { useState } from 'react'
import { ArtTile, personArt, personTint } from '../components/Art'
import { BackButton, ScreenTitle } from '../components/common'
import { GROUPS } from '../data/people'
import { usePeople } from '../lib/people'
import type { GroupId, Person } from '../data/types'
import { useSettings } from '../lib/settings'

interface Props {
  onPick: (person: Person) => void
  onBack: () => void
}

export function PersonSelect({ onPick, onBack }: Props) {
  const { settings } = useSettings()
  const { people } = usePeople()
  const [group, setGroup] = useState<GroupId | 'all'>('all')

  const visible = people.filter((p) => !settings.hiddenPeople.includes(p.id))
  const usedGroups = GROUPS.filter((g) => visible.some((p) => p.groups.includes(g.id)))
  const shown = group === 'all' ? visible : visible.filter((p) => p.groups.includes(group))

  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech={`누구를 알아볼까요? ${shown.map((p) => p.name).join(", ")}.`}>누구를 알아볼까요?</ScreenTitle>

      {usedGroups.length > 1 && (
        <div className="chip-row" role="tablist">
          <button type="button" className={group === 'all' ? 'chip on' : 'chip'} onClick={() => setGroup('all')}>
            모두
          </button>
          {usedGroups.map((g) => (
            <button key={g.id} type="button" className={group === g.id ? 'chip on' : 'chip'} onClick={() => setGroup(g.id)}>
              {g.name}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="empty">보이는 인물이 없어요. 선생님께 말해요.</p>
      ) : (
        <div className="card-grid">
          {shown.map((p) => (
            <div key={p.id} className="person-card-wrap">
              <button type="button" className="person-card" onClick={() => onPick(p)}>
                <ArtTile name={personArt(p)} tint={personTint(p)} size={130} />
                <span className="person-name">{p.name}</span>
                <span className="person-line">{p.oneLine}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
